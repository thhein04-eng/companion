import type { SaleResult } from 'deal-analyzer-calculations';
import {
  tPlural,
  translate,
  useT,
  useTx,
  type MessageKey,
  type TFunction,
} from 'shared-i18n';
import { currency, percent2, tableClass, tdClass } from 'shared-ui';

/** "Sale after 7 years", "Sale after 7 yr 6 mo" or "Sale after 90 months" (contracts § SaleSummary). */
export function saleHeading(
  exitMonth: number,
  unit: 'years' | 'months',
  t: TFunction = (key, params) => translate('en', key, params),
): string {
  if (unit === 'months') return tPlural(t, 'sale.afterMonths', exitMonth);
  const y = Math.floor(exitMonth / 12);
  const m = exitMonth % 12;
  if (m === 0) return tPlural(t, 'sale.afterYears', y);
  return y === 0 ? t('sale.afterMo', { m }) : t('sale.afterYrMo', { y, m });
}

/** Signed currency with a true minus sign; −0 (a negated $0) shows as "$0.00". */
export function signedMoney(n: number): string {
  const v = n + 0;
  return v < 0 ? `−${currency.format(-v)}` : currency.format(Math.abs(v));
}

const VERDICT: Record<
  SaleResult['verdict'],
  { label: MessageKey; className: string }
> = {
  profit: { label: 'sale.profit', className: 'bg-good-soft text-good' },
  loss: { label: 'sale.loss', className: 'bg-bad-soft text-bad' },
  'break-even': {
    label: 'sale.breakEvenVerdict',
    className: 'border-line bg-sunk text-fg',
  },
};

type Row = {
  id: string;
  label: string;
  value: string;
  note?: string;
  tone?: 'bad' | 'total';
};

/** The sale waterfall, profit, return and verdict (spec 013 US1). */
export function SaleSummary({
  result,
  unit,
}: {
  result: SaleResult;
  unit: 'years' | 'months';
}) {
  const t = useT();
  const tx = useTx();
  const nonRental = result.mode === 'non-rental';
  const verdict = VERDICT[result.verdict];
  const ret = result.returnOnCash;
  const rows: Row[] = [
    {
      id: 'sale-price',
      label: t('sale.rowPrice'),
      value: currency.format(result.salePrice),
    },
    {
      id: 'sale-selling-costs',
      label: t('sale.rowSelling'),
      value: signedMoney(-result.sellingCosts),
    },
    {
      id: 'sale-balance',
      label: t('sale.rowBalance'),
      value: signedMoney(-result.remainingBalance),
    },
    {
      id: 'sale-net-proceeds',
      label: t('sale.rowNetProceeds'),
      value: signedMoney(result.netSaleProceeds),
      tone: 'total',
    },
    {
      id: 'sale-cash-flow',
      label: t('sale.rowCashFlow'),
      value: signedMoney(result.cumulativeCashFlow),
      note: nonRental ? t('sale.noRentalNote') : t('sale.afterDebtNote'),
    },
    {
      id: 'sale-invested',
      label: t('sale.rowInvested'),
      value: signedMoney(-result.totalCashInvested),
    },
    {
      id: 'sale-profit',
      label: t('sale.rowTotalProfit'),
      value: signedMoney(result.totalNetProfit),
      tone: 'total',
    },
    {
      id: 'sale-return',
      label: t('sale.rowReturn'),
      value: ret.value == null ? t('da.na') : percent2.format(ret.value),
      note: ret.naReason ? tx(ret.naReason) : undefined,
    },
  ];

  return (
    <div data-testid="sale-summary" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="m-0 font-display text-h3 font-semibold text-fg">
          {saleHeading(result.exitMonth, unit, t)}
        </h3>
        <span
          data-testid="sale-verdict"
          className={`inline-flex items-center rounded-full border border-transparent px-3 py-1 text-[13px] font-semibold ${verdict.className}`}
        >
          {t(verdict.label)}
        </span>
      </div>
      <div className="min-w-0 overflow-x-auto rounded-xl border border-line bg-surface">
        <table className={tableClass}>
          <caption className="sr-only">{t('sale.waterfallCaption')}</caption>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                data-testid={row.id}
                className={row.tone === 'total' ? 'font-semibold' : undefined}
              >
                <th
                  scope="row"
                  className={`${tdClass} text-left font-medium text-fg`}
                >
                  {row.label}
                  {row.note ? (
                    <span className="block text-[12.5px] font-normal text-muted">
                      {row.note}
                    </span>
                  ) : null}
                </th>
                <td
                  data-value=""
                  className={`${tdClass} text-right ${
                    // Deductions read as minus signs; only a negative result is red.
                    row.tone === 'total' && row.value.startsWith('−')
                      ? 'text-bad'
                      : 'text-fg'
                  }`}
                >
                  {row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {nonRental ? (
        <p className="m-0 text-small text-muted">{t('sale.excludesHolding')}</p>
      ) : null}
      {result.forcedAppreciationNote ? (
        <p className="m-0 text-small text-muted">{t('sale.forcedNote')}</p>
      ) : null}
    </div>
  );
}
