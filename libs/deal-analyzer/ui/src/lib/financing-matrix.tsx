'use client';

import {
  interpolateNodes,
  useT,
  useTx,
  type MessageKey,
  type TFunction,
} from 'shared-i18n';
import type { ReactNode } from 'react';
import type {
  DscrResult,
  FinancingMatrix as FinancingMatrixData,
  FinancingOptionResult,
  FinancingPhase,
} from 'deal-analyzer-calculations';
import type {
  ArmTerms,
  FieldError,
  FinancingOptionId,
} from 'shared-calculations';
import { Ripple, currency, percent1 } from 'shared-ui';
import { dscrStatus } from './dscr-card';
import { FinancingTermsEditor } from './financing-terms-editor';
import { formatDscr, formatDscrMinimum } from './format-dscr';
import { StatusPill } from './rule-indicator';
import { SegmentedOptions } from './segmented-options';

export interface FinancingMatrixProps {
  matrix: FinancingMatrixData;
  scenarioName: string;
  /** The Deal Analyzer's monthly NOI, for the cash-flow breakdown. */
  noiMonthly: number;
  errors: FieldError[];
  onSelect: (id: FinancingOptionId) => void;
  onTermsChange: (id: FinancingOptionId, patch: Partial<ArmTerms>) => void;
  onReset: () => void;
}

const TOGGLE_OPTIONS = [
  { value: 'conventional', label: 'fin.conventional' },
  { value: 'arm', label: 'fin.arm' },
  { value: 'dscr', label: 'fin.dscrLoan' },
] as const satisfies readonly { value: FinancingOptionId; label: MessageKey }[];

type RowKey =
  | 'rate'
  | 'term'
  | 'down-payment'
  | 'loan-amount'
  | 'cash-invested'
  | 'monthly-pi'
  | 'monthly-pmi'
  | 'cash-flow'
  | 'coc'
  | 'dscr'
  | 'rent-needed';

interface RowDef {
  key: RowKey;
  label: string;
  /** Per-phase rows render one value per phase (the ARM has two). */
  phase?: (phase: FinancingPhase) => ReactNode;
  option?: (option: FinancingOptionResult) => ReactNode;
}

function money(value: number): ReactNode {
  return (
    <Ripple value={value}>
      {value < 0 ? (
        <span className="text-bad">{currency.format(value)}</span>
      ) : (
        currency.format(value)
      )}
    </Ripple>
  );
}

function DscrValue({ dscr }: { dscr: DscrResult }) {
  const t = useT();
  const { status, text } = dscrStatus(dscr, t);
  return (
    <span className="flex flex-col items-start gap-0.5">
      <span
        className={`num ${status === 'fail' ? 'font-medium text-bad' : ''}`}
      >
        {dscr.value != null ? formatDscr(dscr.value) : t('fin.na')}
      </span>
      <StatusPill status={status} text={text} />
      {dscr.coversDebtService === false ? (
        <span className="text-xs text-bad">{t('fin.noiNoCover')}</span>
      ) : null}
    </span>
  );
}

function rentNeeded(dscr: DscrResult, t: TFunction): ReactNode {
  if (dscr.minimum == null) return '—';
  if (dscr.meetsMinimum) return t('fin.met');
  return dscr.rentForMinimum != null
    ? t('da.perMonth', { amount: currency.format(dscr.rentForMinimum) })
    : t('fin.na');
}

function rowsFor(t: TFunction, dscrMinimum: number | null): RowDef[] {
  return [
    {
      key: 'rate',
      label: t('fin.rate'),
      option: (o) =>
        o.id === 'arm'
          ? `${(o.terms as ArmTerms).annualRatePct}% → ${(o.terms as ArmTerms).adjustedRatePct}%`
          : `${o.terms.annualRatePct}%`,
    },
    {
      key: 'term',
      label: t('fin.term'),
      option: (o) => t('fin.years', { n: o.terms.termYears }),
    },
    {
      key: 'down-payment',
      label: t('fin.downPayment'),
      option: (o) =>
        `${currency.format(o.downPayment)} (${o.terms.downPaymentPct}%)`,
    },
    {
      key: 'loan-amount',
      label: t('fin.loanAmount'),
      option: (o) => currency.format(o.loanAmount),
    },
    {
      key: 'cash-invested',
      label: t('fin.cashInvested'),
      option: (o) => currency.format(o.totalCashInvested),
    },
    {
      key: 'monthly-pi',
      label: t('fin.monthlyPi'),
      phase: (p) => currency.format(p.monthlyPrincipalAndInterest),
    },
    {
      key: 'monthly-pmi',
      label: t('fin.monthlyPmi'),
      phase: (p) => currency.format(p.monthlyPmi),
    },
    {
      key: 'cash-flow',
      label: t('fin.monthlyCashFlow'),
      phase: (p) => money(p.monthlyCashFlow),
    },
    {
      key: 'coc',
      label: t('fin.coc'),
      phase: (p) =>
        p.cashOnCashReturn.value != null
          ? percent1.format(p.cashOnCashReturn.value)
          : t('fin.na'),
    },
    {
      key: 'dscr',
      label: t('fin.dscr'),
      phase: (p) => <DscrValue dscr={p.dscr} />,
    },
    {
      key: 'rent-needed',
      label:
        dscrMinimum != null
          ? t('fin.rentFor', { min: formatDscrMinimum(dscrMinimum) })
          : t('fin.rentForMin'),
      phase: (p) => rentNeeded(p.dscr, t),
    },
  ];
}

function phaseTag(phase: FinancingPhase, t: TFunction): string {
  return t('fin.phaseYears', { from: phase.fromYear, to: phase.toYear });
}

/** One matrix cell's content; `idPrefix` keeps the narrow layout's test ids distinct. */
function CellContent({
  row,
  option,
  idPrefix,
}: {
  row: RowDef;
  option: FinancingOptionResult;
  idPrefix: string;
}) {
  const t = useT();
  // An option with invalid terms shows "—" everywhere (FR-011).
  if (!option.phases) return <>—</>;
  if (row.option) return <>{row.option(option)}</>;
  if (!row.phase) return <>—</>;
  if (option.phases.length === 1) return <>{row.phase(option.phases[0])}</>;
  return (
    <span className="flex flex-col gap-1">
      {option.phases.map((phase, i) => (
        <span
          key={phase.label}
          data-testid={`${idPrefix}${row.key}-${option.id}-${i === 0 ? 'initial' : 'reset'}`}
          className="flex flex-col"
        >
          <span className="text-xs text-muted">{phaseTag(phase, t)}</span>
          <span>{row.phase?.(phase)}</span>
        </span>
      ))}
    </span>
  );
}

function Breakdown({
  option,
  noiMonthly,
}: {
  option: FinancingOptionResult;
  noiMonthly: number;
}) {
  const t = useT();
  const tx = useTx();
  if (!option.phases) return null;
  return (
    <div
      data-testid="financing-breakdown"
      className="flex flex-col gap-1 rounded-md bg-sunk px-3 py-2 text-sm text-fg"
    >
      {option.phases.map((phase) => (
        <p key={phase.label} className="num">
          {option.phases && option.phases.length > 1 ? (
            <span className="font-medium">{tx(phase.label)}: </span>
          ) : null}
          {interpolateNodes(t('fin.breakdown'), {
            noi: currency.format(noiMonthly),
            pi: currency.format(phase.monthlyPrincipalAndInterest),
            pmi: currency.format(phase.monthlyPmi),
            cf: (
              <span
                className={
                  phase.monthlyCashFlow < 0
                    ? 'font-medium text-bad'
                    : 'font-medium'
                }
              >
                {currency.format(phase.monthlyCashFlow)}
              </span>
            ),
          })}
        </p>
      ))}
    </div>
  );
}

/**
 * Conventional vs. ARM vs. DSCR loan on the same property (spec 006 User
 * Story 2). A segmented toggle picks the structure in focus; ≥ sm shows a
 * comparison table, narrower screens only the selected structure (FR-010).
 */
export function FinancingMatrix({
  matrix,
  scenarioName,
  noiMonthly,
  errors,
  onSelect,
  onTermsChange,
  onReset,
}: FinancingMatrixProps) {
  const t = useT();
  const tx = useTx();
  if (matrix.options === null) {
    return (
      <div data-testid="financing-matrix">
        <p data-testid="financing-matrix-na" className="text-sm text-muted">
          {tx(matrix.naReason ?? '')}
        </p>
      </div>
    );
  }

  const options = matrix.options;
  const selected = options.find((o) => o.id === matrix.selected) ?? options[0];
  const rows = rowsFor(t, matrix.dscrMinimum);
  const highlight = (id: FinancingOptionId) =>
    id === selected.id ? 'bg-accent-soft' : '';

  return (
    <div data-testid="financing-matrix" className="flex flex-col gap-4">
      <p className="text-sm text-muted">{t('fin.intro')}</p>
      <SegmentedOptions
        label={t('fin.loanStructure')}
        value={selected.id}
        options={TOGGLE_OPTIONS.map((o) => ({
          value: o.value,
          label: t(o.label),
        }))}
        onValueChange={onSelect}
        data-testid="financing-toggle"
      />

      <div className="hidden overflow-x-auto rounded-xl border border-line bg-surface sm:block">
        <table className="num w-full border-collapse text-[14px]">
          <caption className="sr-only">
            {t('fin.caption', { name: scenarioName })}
          </caption>
          <thead className="text-left">
            <tr>
              <th
                scope="col"
                className="border-b border-line px-3 py-2.5 text-[13px] font-medium text-muted"
              >
                <span className="sr-only">{t('fin.metric')}</span>
              </th>
              {options.map((o) => (
                <th
                  key={o.id}
                  scope="col"
                  data-testid={`financing-col-${o.id}`}
                  data-selected={o.id === selected.id ? 'true' : undefined}
                  aria-current={o.id === selected.id ? 'true' : undefined}
                  className={`px-3 py-2 align-bottom ${highlight(o.id)} ${
                    o.id === selected.id ? 'border-b-2 border-accent' : ''
                  }`}
                >
                  <span className="block font-semibold text-fg">
                    {tx(o.name)}
                  </span>
                  <span className="block text-xs font-normal text-muted">
                    {o.phases ? tx(o.description) : t('fin.fixTerms')}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-t border-line">
                <th
                  scope="row"
                  className="px-3 py-2 text-left font-medium text-muted"
                >
                  {row.label}
                </th>
                {options.map((o) => (
                  <td
                    key={o.id}
                    data-testid={`${row.key}-${o.id}`}
                    className={`px-3 py-2 align-top num ${highlight(o.id)}`}
                  >
                    <CellContent row={row} option={o} idPrefix="" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Narrow screens: the selected structure only, so the page never scrolls sideways. */}
      <dl
        data-testid="financing-narrow"
        aria-label={t('fin.narrowLabel', {
          option: tx(selected.name),
          name: scenarioName,
        })}
        className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-lg border border-line bg-surface px-3.5 py-3 text-sm sm:hidden"
      >
        {rows.map((row) => (
          <div key={row.key} className="contents">
            <dt className="font-medium text-muted">{row.label}</dt>
            <dd
              data-testid={`narrow-${row.key}-${selected.id}`}
              className="num"
            >
              <CellContent row={row} option={selected} idPrefix="narrow-" />
            </dd>
          </div>
        ))}
      </dl>

      <Breakdown option={selected} noiMonthly={noiMonthly} />

      <FinancingTermsEditor
        key={selected.id}
        option={selected}
        errors={errors}
        isCustomized={matrix.isCustomized}
        onChange={(patch) => onTermsChange(selected.id, patch)}
        onReset={onReset}
      />
    </div>
  );
}
