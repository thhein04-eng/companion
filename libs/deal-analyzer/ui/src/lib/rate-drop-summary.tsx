import type {
  RateDropBreakeven,
  RateDropResult,
} from 'deal-analyzer-calculations';
import {
  englishT,
  useT,
  useTx,
  type TextTranslator,
  type TFunction,
} from 'shared-i18n';
import { currency } from 'shared-ui';
import { ResultTable, type ResultRow } from './refinance-result-table';
import { signedMoney } from './sale-summary';

/** "1 yr 6 mo", "2 yr" or "7 mo". */
export function yearsMonthsLabel(
  months: number,
  t: TFunction = englishT,
): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return t('refi.moShort', { n: rest });
  return rest === 0
    ? t('refi.yrShort', { n: years })
    : t('refi.yrMoShort', { y: years, m: rest });
}

/** The breakeven as text: a month with its years and loan month, or the reason there is none. */
export function breakevenText(
  b: RateDropBreakeven,
  t: TFunction = englishT,
  tx: TextTranslator = (s) => s,
): {
  value: string;
  note?: string;
} {
  switch (b.kind) {
    case 'month':
      return {
        value: t('refi.monthN', { n: b.months }),
        note: t('refi.breakevenNote', {
          span: yearsMonthsLabel(b.months, t),
          month: b.loanMonth,
        }),
      };
    case 'immediate':
      return { value: t('refi.immediate') };
    case 'none':
      return { value: t('refi.noBreakeven'), note: tx(b.reason) };
    case 'beyond-term':
      return { value: t('refi.beyondTerm') };
  }
}

/** The Deal Strip headline for Rate-drop mode: the breakeven in months, or why there is none. */
export function breakevenHeadline(
  result: RateDropResult,
  t: TFunction = englishT,
  tx: TextTranslator = (s) => s,
): {
  value: number | null;
  naReason: string | null;
} {
  const b = result.breakeven;
  if (b.kind === 'month') return { value: b.months, naReason: null };
  if (b.kind === 'immediate') return { value: 0, naReason: null };
  return { value: null, naReason: breakevenText(b, t, tx).value };
}

/** The rows of the rate-drop comparison (spec 014 US3, contracts/refinance-ui.md). */
export function rateDropRows(
  result: RateDropResult,
  t: TFunction = englishT,
  tx: TextTranslator = (s) => s,
): ResultRow[] {
  const breakeven = breakevenText(result.breakeven, t, tx);
  return [
    {
      id: 'refi-pi-current',
      label: t('refi.currentPi'),
      value: currency.format(result.currentPi),
    },
    {
      id: 'refi-pi-new',
      label: t('refi.newPi'),
      value: currency.format(result.newPi),
    },
    {
      id: 'refi-savings',
      label: t('refi.monthlySavings'),
      value: signedMoney(result.monthlySavings),
      note: result.monthlySavings < 0 ? t('refi.higherPayment') : undefined,
      tone: 'total',
    },
    { id: 'refi-breakeven', label: t('refi.breakeven'), ...breakeven },
    {
      id: 'refi-net-savings',
      label: t('refi.netSavings'),
      value: signedMoney(result.netSavings),
      tone: 'total',
    },
  ];
}

/** Keep the current mortgage, or refinance it at a lower rate (spec 014 US3). */
export function RateDropSummary({ result }: { result: RateDropResult }) {
  const t = useT();
  const tx = useTx();
  return (
    <div data-testid="refinance-summary" className="flex flex-col gap-3">
      <ResultTable
        caption={t('refi.rateDropCaption')}
        rows={rateDropRows(result, t, tx)}
      />
      {result.termExtended ? (
        <p
          data-testid="refi-extended-note"
          className="m-0 text-small text-muted"
        >
          {t('refi.extendedNote')}
        </p>
      ) : null}
    </div>
  );
}
