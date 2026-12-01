'use client';

import { useRef, useState } from 'react';
import { useT, useTx } from 'shared-i18n';
import {
  formatDealField,
  formatRentWithUnits,
  hasOwnerUnit,
  normalizeUnits,
  readDealField,
  type FieldError,
} from 'shared-calculations';
import {
  useDealEdits,
  useRentalEditor,
  useScenarios,
} from 'shared-data-access';
import { Button } from '../ds/button';
import type { ChipTone } from '../ds/chip';
import { DealValue } from './deal-value';
import { useDealLabels } from './deal-labels';
import { Popover } from '../ds/popover';
import { DownPaymentField } from '../cost-breakdown-panel';
import { currency } from '../formatters';
import { isPrincipalDerived, TermField } from '../loan-input-form';
import { NumberField } from '../number-field';
import { useDealSheet } from './deal-sheet-context';
import { patchEdits } from './patch-edits';
import type { DealChipKey, DealPayment, Headline } from './page-profiles';

export interface ChipPopoverProps {
  chip: DealChipKey;
  tone: ChipTone;
  headline: Headline;
  payment: DealPayment | null;
  errors: FieldError[];
}

const errorFor = (errors: FieldError[], field: string) =>
  errors.find(
    (e) =>
      e.field === field ||
      // Rent roll errors show on the Rent value (spec 012 R7).
      (field === 'rental.grossMonthlyRent' &&
        (e.field.startsWith('rental.units') ||
          e.field === 'rental.moveOutYears')),
  )?.message;

/** The headline preview line: "DSCR 1.18 → 1.24", or why it can't be shown (FR-005). */
export function HeadlinePreview({
  headline,
  atOpen,
}: {
  headline: Headline;
  atOpen: number | null;
}) {
  const tx = useTx();
  if (headline.value == null) {
    return headline.naReason ? (
      <p className="m-0 text-small text-muted" data-testid="headline-preview">
        {tx(headline.naReason)}
      </p>
    ) : null;
  }
  const changed = atOpen != null && atOpen !== headline.value;
  const better =
    changed &&
    (headline.betterWhen === 'higher'
      ? headline.value > (atOpen as number)
      : headline.value < (atOpen as number));
  return (
    <p
      className={`m-0 text-small num ${changed ? (better ? 'text-good' : 'text-bad') : 'text-muted'}`}
      data-testid="headline-preview"
    >
      {headline.label} {atOpen != null ? `${headline.format(atOpen)} → ` : ''}
      {headline.format(headline.value)}
      {changed ? (
        <span data-testid="headline-delta" className="ml-1.5 font-semibold">
          {headline.value > (atOpen as number) ? '+' : '−'}
          {headline.format(Math.abs(headline.value - (atOpen as number)))}
        </span>
      ) : null}
    </p>
  );
}

/** One strip chip and its single-field editor popover (spec 010 FR-004, FR-005). */
export function ChipPopover({
  chip,
  tone,
  headline,
  payment,
  errors,
}: ChipPopoverProps) {
  const t = useT();
  const { fieldLabel, partLabel, localizeDisplay } = useDealLabels();
  const { activeScenario: scenario } = useScenarios();
  const { editDeal, endGesture } = useDealEdits();
  useRentalEditor();
  const sheet = useDealSheet();
  const [open, setOpen] = useState(false);
  const atOpen = useRef<number | null>(null);
  const onChange = patchEdits(editDeal, 'chip');

  const isTotal = chip === 'total';
  const label = isTotal ? t('field.total') : fieldLabel(chip);
  const raw = isTotal ? null : readDealField(scenario, chip);
  const error = isTotal ? undefined : errorFor(errors, chip);
  const value = isTotal
    ? payment
      ? t('payment.perMonthTotal', { amount: currency.format(payment.total) })
      : '—'
    : raw == null
      ? t('deal.add')
      : localizeDisplay(
          chip === 'rental.grossMonthlyRent' && scenario.rental
            ? formatRentWithUnits(scenario.rental)
            : formatDealField(chip, raw),
        );
  const effectiveTone: ChipTone = error ? 'err' : tone;

  // A rent roll of 2+ units, or one the owner lives in, is edited in the sheet's rent roll, not
  // through one number (spec 012 FR-005).
  if (
    chip === 'rental.grossMonthlyRent' &&
    scenario.rental &&
    (normalizeUnits(scenario.rental).length >= 2 ||
      hasOwnerUnit(scenario.rental))
  ) {
    return (
      <DealValue
        tone={effectiveTone}
        label={label}
        value={value}
        data-chip={chip}
        aria-label={t('deal.editRentRoll', {
          label,
          value,
          invalid: error ? ` ${t('deal.invalid')}` : '',
        })}
        aria-invalid={error ? true : undefined}
        onClick={(event) =>
          sheet.open({
            focusField: 'rental.grossMonthlyRent',
            returnFocus: event.currentTarget,
          })
        }
      />
    );
  }

  const editor = (() => {
    switch (chip) {
      case 'total':
        return (
          <div className="flex flex-col gap-1.5">
            {payment?.parts.map((p) => (
              <div
                key={p.field}
                className="flex justify-between gap-3 text-[13.5px]"
              >
                <span className="text-muted">{partLabel(p.field)}</span>
                <b className="num font-semibold">
                  {currency.format(p.monthly)}
                </b>
              </div>
            )) ?? (
              <p className="m-0 text-small text-muted">
                {t('payment.fixLoan')}
              </p>
            )}
            <Button
              size="sm"
              onClick={() => {
                setOpen(false);
                sheet.open({ focusField: 'annualPropertyTax' });
              }}
            >
              {t('payment.editCosts')}
            </Button>
          </div>
        );
      case 'downPayment':
        return (
          <DownPaymentField
            scenario={scenario}
            errors={errors}
            onChange={onChange}
            scrub
          />
        );
      case 'termMonths':
        return (
          <TermField
            scenario={scenario}
            errors={errors}
            onChange={onChange}
            scrub={{ field: 'termMonths', unitMonths: 12 }}
          />
        );
      case 'principal':
        return (
          <NumberField
            label={t('loan.amount')}
            variant="currency"
            min={0}
            value={scenario.principal}
            onValueChange={(v) => editDeal('principal', v ?? 0, 'chip')}
            description={
              isPrincipalDerived(scenario) ? t('loan.derivedHint') : undefined
            }
            error={error}
            scrub={{ field: 'principal' }}
          />
        );
      case 'homePrice':
        return (
          <NumberField
            label={t('cost.homePrice')}
            variant="currency"
            min={0}
            value={scenario.homePrice}
            onValueChange={(v) => editDeal('homePrice', v, 'chip')}
            error={error}
            scrub={{ field: 'homePrice' }}
          />
        );
      case 'annualInterestRatePct':
        return (
          <NumberField
            label={t('loan.rate')}
            suffix="%"
            min={0}
            step={0.01}
            value={scenario.annualInterestRatePct}
            onValueChange={(v) =>
              editDeal('annualInterestRatePct', v ?? 0, 'chip')
            }
            error={error}
            scrub={{ field: 'annualInterestRatePct' }}
          />
        );
      case 'rental.grossMonthlyRent':
        return (
          <NumberField
            label={t('rentRoll.monthlyRent')}
            variant="currency"
            min={0}
            value={scenario.rental?.grossMonthlyRent ?? null}
            onValueChange={(v) => {
              if (scenario.rental == null && v == null) return;
              editDeal('rental.grossMonthlyRent', v ?? 0, 'chip');
            }}
            error={error}
            scrub={{ field: 'rental.grossMonthlyRent' }}
          />
        );
    }
  })();

  return (
    <Popover
      label={t('deal.editLabel', { label })}
      open={open}
      onOpenChange={(next) => {
        if (next) atOpen.current = headline.value;
        else endGesture();
        setOpen(next);
      }}
      trigger={
        <DealValue
          tone={effectiveTone}
          label={label}
          value={isTotal ? value : raw == null ? null : value}
          data-chip={chip}
          aria-label={t('deal.chipAria', {
            label: isTotal ? t('field.monthlyPayment') : label,
            value: raw == null && !isTotal ? t('deal.add') : value,
            invalid: error ? ` ${t('deal.invalid')}` : '',
          })}
          aria-invalid={error ? true : undefined}
        />
      }
    >
      {editor}
      <HeadlinePreview headline={headline} atOpen={atOpen.current} />
    </Popover>
  );
}
