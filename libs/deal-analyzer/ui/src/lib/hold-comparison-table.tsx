import type { ExitProjection, ExitResult } from 'deal-analyzer-calculations';
import { useT, type MessageKey } from 'shared-i18n';
import { currency, percent2, tableClass, tdClass, thClass } from 'shared-ui';

const ROWS: {
  key: string;
  label: MessageKey;
  get: (r: ExitResult, na: string) => string;
}[] = [
  {
    key: 'irr',
    label: 'pf.irr',
    get: (r, na) =>
      r.preTax.irr.value == null ? na : percent2.format(r.preTax.irr.value),
  },
  {
    key: 'irr-after-tax',
    label: 'pf.irrAfterTax',
    get: (r, na) =>
      r.afterTax == null
        ? '—'
        : r.afterTax.irr.value == null
          ? na
          : percent2.format(r.afterTax.irr.value),
  },
  {
    key: 'profit',
    label: 'pf.totalNetProfit',
    get: (r) => currency.format(r.preTax.totalNetProfit),
  },
  {
    key: 'multiple',
    label: 'pf.equityMultiple',
    get: (r, na) =>
      r.preTax.equityMultiple.value == null
        ? na
        : `${r.preTax.equityMultiple.value.toFixed(2)}×`,
  },
  {
    key: 'net-proceeds',
    label: 'pf.netSaleProceeds',
    get: (r) => currency.format(r.netSaleProceeds),
  },
];

/** Exit returns side by side for 5, 7, 10 years and the chosen hold (spec 009 FR-013). */
export function HoldComparisonTable({
  projections,
  chosen,
}: {
  projections: ExitProjection[];
  chosen: number;
}) {
  const t = useT();
  const results = projections
    .map((p) => p.result)
    .filter((r): r is ExitResult => r != null);
  return (
    <div
      role="region"
      aria-label={t('pf.holdComparison')}
      tabIndex={0}
      data-testid="hold-comparison"
      className="min-w-0 overflow-x-auto rounded-xl border border-line bg-surface"
    >
      <table className={tableClass}>
        <caption className="sr-only">{t('pf.holdCaption')}</caption>
        <thead>
          <tr>
            <th scope="col" className={thClass}>
              <span className="sr-only">{t('fin.metric')}</span>
            </th>
            {results.map((r) => (
              <th
                key={r.holdYears}
                scope="col"
                aria-current={r.holdYears === chosen ? 'true' : undefined}
                className={`${thClass} text-right ${r.holdYears === chosen ? 'bg-accent-soft text-accent' : ''}`}
              >
                {t('pf.holdYears', { n: r.holdYears })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.key}>
              <th
                scope="row"
                className={`${tdClass} text-left font-medium text-muted`}
              >
                {t(row.label)}
              </th>
              {results.map((r) => (
                <td
                  key={r.holdYears}
                  data-testid={`hold-${r.holdYears}-${row.key}`}
                  className={`${tdClass} text-right ${r.holdYears === chosen ? 'bg-accent-soft font-semibold' : ''}`}
                >
                  {row.get(r, t('da.na'))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
