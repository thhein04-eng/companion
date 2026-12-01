import type { WealthProjection, WealthYear } from 'deal-analyzer-calculations';
import { useT, type MessageKey } from 'shared-i18n';
import { currency } from 'shared-ui';

const COLUMNS: {
  key: string;
  label: MessageKey;
  get: (y: WealthYear) => number | null;
}[] = [
  { key: 'value', label: 'wealth.colValue', get: (y) => y.propertyValue },
  { key: 'balance', label: 'wealth.colBalance', get: (y) => y.loanBalance },
  { key: 'equity', label: 'wealth.equity', get: (y) => y.equity },
  {
    key: 'initial-equity',
    label: 'wealth.colInitialEquity',
    get: (y) => y.initialEquity,
  },
  {
    key: 'principal-paid',
    label: 'wealth.colPrincipalPaid',
    get: (y) => y.principalPaid,
  },
  {
    key: 'market-appreciation',
    label: 'wealth.colMarketApp',
    get: (y) => y.marketAppreciation,
  },
  {
    key: 'forced-appreciation',
    label: 'wealth.colForcedApp',
    get: (y) => y.forcedAppreciation,
  },
  { key: 'cash-flow', label: 'wealth.colCashFlow', get: (y) => y.cashFlow },
  {
    key: 'cum-cash-flow',
    label: 'wealth.cumCashFlow',
    get: (y) => y.cumulativeCashFlow,
  },
  { key: 'interest', label: 'wealth.colInterest', get: (y) => y.interest },
  {
    key: 'depreciation',
    label: 'wealth.colDepreciation',
    get: (y) => y.depreciation,
  },
  { key: 'taxable', label: 'wealth.colTaxable', get: (y) => y.taxableIncome },
  { key: 'tax-effect', label: 'wealth.colTaxEffect', get: (y) => y.taxEffect },
  { key: 'net-worth', label: 'wealth.netWorth', get: (y) => y.netWorth },
  {
    key: 'net-worth-after-tax',
    label: 'wealth.colNetWorthAfterTax',
    get: (y) => y.netWorthAfterTax,
  },
];

/** Year-by-year projection table (spec 008 FR-012). Scrolls inside its own region. */
export function WealthTable({
  projection,
  hasExtraPayments,
}: {
  projection: WealthProjection & { years: WealthYear[] };
  hasExtraPayments: boolean;
}) {
  const t = useT();
  return (
    <div data-testid="wealth-table" className="flex flex-col gap-2">
      <div
        role="region"
        aria-label={t('wealth.yearByYearLabel')}
        tabIndex={0}
        className="overflow-x-auto rounded-xl border border-line bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <table className="num w-full border-collapse text-[14px]">
          <caption className="sr-only">
            {t('wealth.tableCaption', { year: projection.horizonYears })}
          </caption>
          <thead className="text-left">
            <tr>
              <th
                scope="col"
                className="border-b border-line px-3 py-2.5 text-[13px] font-medium text-muted"
              >
                {t('wealth.year')}
              </th>
              {COLUMNS.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className="whitespace-nowrap px-3 py-2 text-right font-medium"
                >
                  {t(c.label)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {projection.years.map((y) => (
              <tr
                key={y.year}
                data-testid={`wealth-row-${y.year}`}
                className="border-t border-line"
              >
                <th
                  scope="row"
                  className="whitespace-nowrap px-3 py-2 text-left font-medium text-fg"
                >
                  {y.year === 0 ? t('wealth.purchase') : y.year}
                  {y.year === projection.moveOutYear ? (
                    <span
                      data-testid="move-out-marker"
                      className="ml-2 rounded-full bg-sunk px-2 py-0.5 text-[11.5px] font-semibold text-fg"
                    >
                      {t('wealth.moveOut')}
                    </span>
                  ) : null}
                </th>
                {COLUMNS.map((c) => {
                  const value = c.get(y);
                  return (
                    <td
                      key={c.key}
                      data-testid={c.key}
                      className={`whitespace-nowrap px-3 py-2 text-right num ${
                        value != null && value < 0 ? 'text-bad' : ''
                      }`}
                    >
                      {value == null ? '—' : currency.format(value)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted">{t('wealth.taxNote')}</p>
      {hasExtraPayments ? (
        <p data-testid="wealth-extra-note" className="text-xs text-muted">
          {t('wealth.extraNote')}
        </p>
      ) : null}
    </div>
  );
}
