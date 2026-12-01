import type { CashOutResult } from 'deal-analyzer-calculations';
import type { RatioResult } from 'shared-calculations';
import {
  englishT,
  useT,
  useTx,
  type TextTranslator,
  type TFunction,
} from 'shared-i18n';
import { currency, percent2 } from 'shared-ui';
import { ResultTable, type ResultRow } from './refinance-result-table';
import { signedMoney } from './sale-summary';

/** "+$452.48 a month vs. current" — the new payment against the current one. */
export function piChangeNote(change: number, t: TFunction = englishT): string {
  if (change === 0) return t('refi.sameAsCurrent');
  const amount = signedMoney(Math.abs(change));
  return t('refi.piChange', { sign: change > 0 ? '+' : '−', amount });
}

/** A ratio as a percentage with a true minus sign; `N/A` when it has no value. */
export function signedPercent(value: number | null, na = 'N/A'): string {
  if (value == null) return na;
  const text = percent2.format(Math.abs(value));
  // A value that rounds to 0.00% never shows a minus sign.
  return value < 0 && text !== '0.00%' ? `−${text}` : text;
}

const ratio = (r: RatioResult, t: TFunction, tx: TextTranslator) => ({
  value: signedPercent(r.value, t('da.na')),
  note: r.value == null && r.naReason ? tx(r.naReason) : undefined,
});

/** The rows of the cash-out table: proceeds (US1), then capital recycled (US2). */
export function cashOutRows(
  result: CashOutResult,
  t: TFunction = englishT,
  tx: TextTranslator = (s) => s,
): ResultRow[] {
  return [
    {
      id: 'refi-new-loan',
      label: t('refi.newLoan'),
      value: currency.format(result.newLoan),
    },
    {
      id: 'refi-payoff',
      label: t('refi.payoff'),
      value: signedMoney(-result.payoff),
    },
    {
      id: 'refi-closing',
      label: t('refi.closingCosts'),
      value: signedMoney(-result.closingCosts),
    },
    {
      id: 'refi-net-proceeds',
      label: result.isCashIn ? t('refi.cashInRefi') : t('refi.netProceeds'),
      value: signedMoney(result.netProceeds),
      note: result.isCashIn ? t('refi.bringCash') : undefined,
      tone: 'total',
    },
    {
      id: 'refi-pi-current',
      label: t('refi.currentPi'),
      value: currency.format(result.currentPi),
    },
    {
      id: 'refi-pi-new',
      label: t('refi.newPi'),
      value: currency.format(result.newPi),
      note: piChangeNote(result.piChange, t),
    },
    {
      id: 'refi-invested',
      label: t('refi.totalInvested'),
      value: signedMoney(result.totalCashInvested),
    },
    {
      id: 'refi-cash-left',
      label: t('refi.cashLeft'),
      value: signedMoney(result.cashLeft),
      note: result.allCashRecovered ? t('refi.allRecovered') : undefined,
      tone: 'total',
    },
    {
      id: 'refi-recycled',
      label: t('refi.recycled'),
      ...ratio(result.capitalRecycledPct, t, tx),
    },
    {
      id: 'refi-coc-before',
      label: t('refi.cocBefore'),
      ...ratio(result.cashOnCashBefore, t, tx),
    },
    result.allCashRecovered
      ? {
          id: 'refi-coc-after',
          label: t('refi.cocAfter'),
          value: t('refi.allRecovered'),
          note: t('refi.surplus', {
            amount: currency.format(result.cashSurplus),
          }),
        }
      : {
          id: 'refi-coc-after',
          label: t('refi.cocAfter'),
          ...ratio(result.cashOnCashAfter, t, tx),
        },
  ];
}

/** The cash-out refinance proceeds and the capital left in the deal (spec 014 US1, US2). */
export function CashOutSummary({ result }: { result: CashOutResult }) {
  const t = useT();
  const tx = useTx();
  return (
    <div data-testid="refinance-summary" className="flex flex-col gap-3">
      <ResultTable
        caption={t('refi.cashOutCaption')}
        rows={cashOutRows(result, t, tx)}
      />
    </div>
  );
}
