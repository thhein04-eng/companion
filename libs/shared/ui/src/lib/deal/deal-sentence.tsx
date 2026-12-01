'use client';

import { useState, type KeyboardEvent } from 'react';
import { interpolateNodes, tPlural, useT } from 'shared-i18n';
import {
  formatDealField,
  hasOwnerUnit,
  normalizeUnits,
  readDealField,
  type DealFieldKey,
  type DownPayment,
} from 'shared-calculations';
import { useDealEdits, useScenarios } from 'shared-data-access';
import { isPrincipalDerived } from '../loan-input-form';
import { useDealLabels } from './deal-labels';

const tokenClass =
  'num cursor-pointer rounded-xs border-b-[1.5px] border-dashed border-accent bg-transparent px-px font-semibold text-accent';

/** One editable value in the sentence: a button that swaps to an inline field (FR-025). */
function Token({
  field,
  display,
  placeholder,
  initial,
  commit,
}: {
  field: DealFieldKey;
  display: string | null;
  placeholder: string;
  initial: number | null;
  commit: (value: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const { fieldLabel } = useDealLabels();
  const label = fieldLabel(field);
  if (editing) {
    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const n = Number(draft.replace(/[$,%\s]/g, ''));
        if (draft.trim() !== '' && Number.isFinite(n)) commit(n);
        setEditing(false);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setEditing(false);
      }
    };
    return (
      <input
        aria-label={label}
        autoFocus
        inputMode="decimal"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => {
          const n = Number(draft.replace(/[$,%\s]/g, ''));
          if (draft.trim() !== '' && Number.isFinite(n)) commit(n);
          setEditing(false);
        }}
        className="num inline-block w-24 rounded-xs border border-accent bg-surface px-1 text-[15px] text-fg outline-none"
      />
    );
  }
  return (
    <button
      type="button"
      aria-label={`${label} ${display ?? placeholder}`}
      className={tokenClass}
      onClick={() => {
        setDraft(initial == null ? '' : String(initial));
        setEditing(true);
      }}
    >
      {display ?? placeholder}
    </button>
  );
}

/**
 * The deal as an editable sentence (spec 010 US4, FR-025): "Buying a $450,000 home with 20%
 * down, so borrowing $360,000 at 6.5% for 30 years, renting it for $3,200/mo." Derived values
 * are plain text.
 */
export function DealSentence() {
  const t = useT();
  const { activeScenario: s } = useScenarios();
  const { editDeal } = useDealEdits();
  const dp = s.downPayment as DownPayment | null;
  const rent = s.rental?.grossMonthlyRent ?? null;
  const rollUnits = s.rental ? normalizeUnits(s.rental).length : 0;
  const ownerUnit = s.rental ? hasOwnerUnit(s.rental) : false;
  const derived = isPrincipalDerived(s);
  const fmt = (k: DealFieldKey) => {
    const v = readDealField(s, k);
    return v == null ? null : formatDealField(k, v);
  };

  const termToken = (
    <Token
      field="termMonths"
      display={
        s.termMonths % 12 === 0
          ? t('sentence.termYears', { n: s.termMonths / 12 })
          : t('sentence.termMonths', { n: s.termMonths })
      }
      placeholder={t('sentence.addTerm')}
      initial={s.termMonths % 12 === 0 ? s.termMonths / 12 : s.termMonths}
      commit={(n) =>
        editDeal(
          'termMonths',
          s.termMonths % 12 === 0 ? Math.round(n * 12) : Math.round(n),
          'sentence',
        )
      }
    />
  );

  const rentPart =
    rollUnits >= 2 || ownerUnit
      ? interpolateNodes(t('sentence.rentMulti'), {
          rent: (
            <span className="num font-semibold text-fg">
              {fmt('rental.grossMonthlyRent')}
            </span>
          ),
          units: tPlural(t, 'unit.unitsCount', rollUnits),
        })
      : interpolateNodes(
          t(rent == null ? 'sentence.rentNone' : 'sentence.rentSingle'),
          {
            rent: (
              <Token
                field="rental.grossMonthlyRent"
                display={
                  rent == null
                    ? null
                    : formatDealField('rental.grossMonthlyRent', rent)
                }
                placeholder={t('sentence.addRent')}
                initial={rent}
                commit={(n) =>
                  editDeal('rental.grossMonthlyRent', n, 'sentence')
                }
              />
            ),
          },
        );

  return (
    <p
      data-testid="deal-sentence"
      className="m-0 max-w-none rounded-lg bg-bg p-4 text-[16px] leading-[2.1] text-fg"
    >
      {interpolateNodes(t('sentence.template'), {
        price: (
          <Token
            field="homePrice"
            display={fmt('homePrice')}
            placeholder={t('sentence.addPrice')}
            initial={s.homePrice}
            commit={(n) => editDeal('homePrice', n, 'sentence')}
          />
        ),
        down: (
          <Token
            field="downPayment"
            display={fmt('downPayment')}
            placeholder={t('sentence.addDown')}
            initial={
              dp == null ? null : 'percent' in dp ? dp.percent : dp.amount
            }
            commit={(n) =>
              editDeal(
                'downPayment',
                dp != null && 'amount' in dp ? { amount: n } : { percent: n },
                'sentence',
              )
            }
          />
        ),
        loan: derived ? (
          <b
            className="num font-semibold"
            aria-description={t('sentence.derivedHint')}
          >
            {formatDealField('principal', s.principal)}
          </b>
        ) : (
          <Token
            field="principal"
            display={fmt('principal')}
            placeholder={t('sentence.addLoan')}
            initial={s.principal}
            commit={(n) => editDeal('principal', n, 'sentence')}
          />
        ),
        rate: (
          <Token
            field="annualInterestRatePct"
            display={fmt('annualInterestRatePct')}
            placeholder={t('sentence.addRate')}
            initial={s.annualInterestRatePct}
            commit={(n) => editDeal('annualInterestRatePct', n, 'sentence')}
          />
        ),
        term: termToken,
        rent: rentPart,
      })}
    </p>
  );
}
