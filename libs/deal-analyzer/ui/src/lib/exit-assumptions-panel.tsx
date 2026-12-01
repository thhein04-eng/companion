'use client';

import { useT } from 'shared-i18n';
import {
  HOLD_PRESETS,
  resolveExitAssumptions,
  resolveWealthAssumptions,
} from 'deal-analyzer-calculations';
import type {
  ExitAssumptions,
  FieldError,
  RentalAssumptions,
  WealthAssumptions,
} from 'shared-calculations';
import { Button, NumberField } from 'shared-ui';
import { SegmentedOptions } from './segmented-options';
import type { GrowthPatch } from './use-wealth-editor';

export interface ExitAssumptionsPanelProps {
  rental: RentalAssumptions;
  /** `rental.exit.*`, `rental.wealth.*` and growth errors. */
  errors: FieldError[];
  onExitChange: (patch: Partial<ExitAssumptions>) => void;
  onGrowthChange: (patch: GrowthPatch) => void;
  onExampleRates: () => void;
  onTaxChange: (
    patch: Pick<WealthAssumptions, 'landValuePct' | 'marginalTaxRatePct'>,
  ) => void;
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4 first:border-t-0 first:pt-0">
      <h3 className="eyebrow m-0">{title}</h3>
      {children}
    </div>
  );
}

/**
 * Hold, sale, growth and tax assumptions (spec 009 contracts § ExitAssumptionsPanel). No field
 * passes `min`/`max`: the SDK clamps on commit, which would hide the inline range errors.
 */
export function ExitAssumptionsPanel({
  rental,
  errors,
  onExitChange,
  onGrowthChange,
  onExampleRates,
  onTaxChange,
}: ExitAssumptionsPanelProps) {
  const t = useT();
  const PRESETS = HOLD_PRESETS.map((n) => ({
    value: String(n),
    label: t('exitA.presetYrs', { n }),
  }));
  const errorFor = (field: string) =>
    errors.find((e) => e.field === `rental.${field}`)?.message;
  const exit = resolveExitAssumptions(rental);
  const wealth = resolveWealthAssumptions(rental);
  const preset =
    PRESETS.find((p) => Number(p.value) === exit.holdYears)?.value ?? null;
  const growth = (field: keyof GrowthPatch) => (value: number | null) =>
    onGrowthChange({ [field]: value ?? 0 });

  return (
    <div
      data-testid="exit-assumptions"
      className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-[18px]"
    >
      <Group title={t('exitA.hold')}>
        <div className="flex flex-wrap items-end gap-[var(--space-grid)]">
          <SegmentedOptions
            label={t('exitA.holdPeriod')}
            data-testid="hold-presets"
            value={preset}
            options={PRESETS}
            onValueChange={(v) => onExitChange({ holdYears: Number(v) })}
          />
          <div className="w-40">
            <NumberField
              label={t('exitA.holdYearsLabel')}
              step={1}
              value={exit.holdYears}
              onValueChange={(v) => {
                if (v != null) onExitChange({ holdYears: v });
              }}
              error={errorFor('exit.holdYears')}
            />
          </div>
        </div>
      </Group>
      <Group title={t('exitA.sale')}>
        <div
          data-input-grid=""
          className="grid grid-cols-1 gap-[var(--space-grid)] sm:grid-cols-2"
        >
          <NumberField
            label={t('exitA.sellingCosts')}
            suffix="%"
            step={0.1}
            value={exit.sellingCostsPct}
            onValueChange={(v) => {
              if (v != null) onExitChange({ sellingCostsPct: v });
            }}
            description={t('exitA.sellingHint')}
            error={errorFor('exit.sellingCostsPct')}
          />
        </div>
      </Group>
      <Group title={t('exitA.growth')}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-small text-muted">{t('exitA.shared')}</span>
          <Button
            size="sm"
            data-testid="pro-forma-example-rates"
            onClick={onExampleRates}
          >
            {t('exitA.exampleRates')}
          </Button>
        </div>
        <div
          data-input-grid=""
          className="grid grid-cols-1 gap-[var(--space-grid)] sm:grid-cols-2"
        >
          <NumberField
            label={t('wealth.rentGrowth')}
            suffix="%"
            step={0.1}
            description={t('wealth.perYear')}
            value={rental.rentGrowthPct ?? 0}
            onValueChange={growth('rentGrowthPct')}
            error={errorFor('rentGrowthPct')}
          />
          <NumberField
            label={t('wealth.expenseGrowth')}
            suffix="%"
            step={0.1}
            description={t('wealth.perYear')}
            value={rental.expenseGrowthPct ?? 0}
            onValueChange={growth('expenseGrowthPct')}
            error={errorFor('expenseGrowthPct')}
          />
          <NumberField
            label={t('wealth.appreciation')}
            suffix="%"
            step={0.1}
            description={t('wealth.perYear')}
            value={rental.appreciationPct ?? 0}
            onValueChange={growth('appreciationPct')}
            error={errorFor('appreciationPct')}
          />
        </div>
      </Group>
      <Group title={t('exitA.tax')}>
        <div
          data-input-grid=""
          className="grid grid-cols-1 gap-[var(--space-grid)] sm:grid-cols-2"
        >
          <NumberField
            label={t('wealth.landShare')}
            suffix="%"
            step={0.1}
            value={wealth.landValuePct}
            onValueChange={(v) => {
              if (v != null) onTaxChange({ landValuePct: v });
            }}
            description={t('exitA.landHint')}
            error={errorFor('wealth.landValuePct')}
          />
          <NumberField
            label={t('wealth.marginalTax')}
            suffix="%"
            step={0.1}
            value={wealth.marginalTaxRatePct}
            onValueChange={(v) => {
              if (v != null) onTaxChange({ marginalTaxRatePct: v });
            }}
            error={errorFor('wealth.marginalTaxRatePct')}
          />
        </div>
      </Group>
    </div>
  );
}
