import type { ExitResult, ProFormaYear } from 'deal-analyzer-calculations';
import { useT, type MessageKey } from 'shared-i18n';
import { currency, tableClass, tdClass, thClass } from 'shared-ui';

const COLUMNS: {
  key: string;
  label: MessageKey;
  get: (y: ProFormaYear) => number | null;
}[] = [
  { key: 'gross-income', label: 'pf.colGross', get: (y) => y.grossIncome },
  { key: 'opex', label: 'pf.colOpex', get: (y) => y.operatingExpenses },
  { key: 'noi', label: 'pf.colNoi', get: (y) => y.noi },
  { key: 'debt-service', label: 'pf.colDebt', get: (y) => y.debtService },
  {
    key: 'extra-principal',
    label: 'pf.colExtra',
    get: (y) => y.extraPrincipal,
  },
  {
    key: 'cash-to-investor',
    label: 'pf.colCashToInvestor',
    get: (y) => y.cashToInvestor,
  },
  { key: 'interest', label: 'wealth.colInterest', get: (y) => y.interest },
  {
    key: 'depreciation',
    label: 'wealth.colDepreciation',
    get: (y) => y.depreciation,
  },
  { key: 'taxable', label: 'wealth.colTaxable', get: (y) => y.taxableIncome },
  { key: 'tax-effect', label: 'wealth.colTaxEffect', get: (y) => y.taxEffect },
  {
    key: 'after-tax-cf',
    label: 'pf.colAfterTaxCf',
    get: (y) => y.afterTaxCashFlow,
  },
  { key: 'balance', label: 'wealth.colBalance', get: (y) => y.loanBalance },
  { key: 'value', label: 'wealth.colValue', get: (y) => y.propertyValue },
];

function Money({ value }: { value: number | null }) {
  if (value == null) return <>—</>;
  return value < 0 ? (
    <span className="text-bad">−{currency.format(-value)}</span>
  ) : (
    <>{currency.format(value)}</>
  );
}

/** Year-by-year pro forma with the sale row (spec 009 contracts § ProFormaTable). */
export function ProFormaTable({
  result,
  moveOutYear = null,
}: {
  result: ExitResult;
  /** The owner's move-out year of a house-hacked deal, marked on its row (spec 012 FR-016). */
  moveOutYear?: number | null;
}) {
  const t = useT();
  const sale: [string, string, number][] = [
    ['sale-price', t('pf.salePrice'), result.salePrice],
    ['selling-costs', t('pf.sellingCosts'), -result.sellingCosts],
    ['payoff', t('pf.loanPayoff'), -result.loanPayoff],
    ['net-proceeds', t('pf.netProceeds'), result.netSaleProceeds],
  ];
  return (
    <div data-testid="pro-forma-table" className="flex flex-col gap-2">
      <div
        role="region"
        aria-label={t('pf.byYear')}
        tabIndex={0}
        className="min-w-0 overflow-x-auto rounded-xl border border-line bg-surface"
      >
        <table className={tableClass}>
          <caption className="sr-only">
            {t('pf.caption', { years: result.holdYears })}
          </caption>
          <thead>
            <tr>
              <th scope="col" className={thClass}>
                {t('wealth.year')}
              </th>
              {COLUMNS.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className={`${thClass} whitespace-nowrap text-right`}
                >
                  {t(c.label)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.years.map((y) => (
              <tr key={y.year} data-testid={`pro-forma-row-${y.year}`}>
                <th scope="row" className={`${tdClass} text-left font-medium`}>
                  {y.year}
                  {y.year === moveOutYear ? (
                    <span
                      data-testid="move-out-marker"
                      className="ml-2 rounded-full bg-sunk px-2 py-0.5 text-[11.5px] font-semibold text-fg"
                    >
                      {t('wealth.moveOut')}
                    </span>
                  ) : null}
                </th>
                {COLUMNS.map((c) => (
                  <td
                    key={c.key}
                    data-testid={c.key}
                    className={`${tdClass} whitespace-nowrap text-right`}
                  >
                    <Money value={c.get(y)} />
                  </td>
                ))}
              </tr>
            ))}
            <tr data-testid="pro-forma-sale" className="bg-sunk font-semibold">
              <th scope="row" className={`${tdClass} text-left`}>
                {t('pf.sale')}
              </th>
              {sale.map(([key, label, value]) => (
                <td
                  key={key}
                  data-testid={key}
                  className={`${tdClass} whitespace-nowrap`}
                >
                  <span className="block text-[12.5px] font-medium text-muted">
                    {label}
                  </span>
                  <Money value={value} />
                </td>
              ))}
              <td colSpan={COLUMNS.length - sale.length} className={tdClass} />
            </tr>
          </tbody>
        </table>
      </div>
      <p className="m-0 text-[12.5px] text-muted">{t('pf.cashNote')}</p>
      <p className="m-0 text-[12.5px] text-muted">{t('pf.depNote')}</p>
    </div>
  );
}
