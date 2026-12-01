'use client';

import { useMemo } from 'react';
import type { WealthProjection, WealthYear } from 'deal-analyzer-calculations';
import {
  formatCompactCurrency,
  LineChart,
  type SeriesDef,
} from '@companion/charts';
import { useT } from 'shared-i18n';
import { currency } from 'shared-ui';

type Key = 'netWorth' | 'equity' | 'netWorthAfterTax';

const usd = (value: number) => currency.format(value);

/** Year ticks: every year up to 10, otherwise every 5 plus the last year. */
function ticks(lastYear: number): number[] {
  if (lastYear <= 10) return Array.from({ length: lastYear + 1 }, (_, i) => i);
  const out: number[] = [];
  for (let y = 0; y <= lastYear; y += 5) out.push(y);
  if (out[out.length - 1] !== lastYear) out.push(lastYear);
  return out;
}

/**
 * Net worth (equity + cumulative cash flow), equity and after-tax net worth
 * from purchase to the horizon (spec 008 FR-010).
 */
export function NetWorthChart({
  projection,
}: {
  projection: WealthProjection & { years: WealthYear[] };
}) {
  const t = useT();
  const { years, taxNaReason, moveOutYear } = projection;
  const data = useMemo(
    () =>
      years.map((y) => ({
        x: y.year,
        netWorth: y.netWorth,
        equity: y.equity,
        netWorthAfterTax: y.netWorthAfterTax,
      })),
    [years],
  );
  const series = useMemo<SeriesDef<Key>[]>(
    () => [
      { key: 'netWorth', label: t('wealth.netWorth'), color: 1 },
      { key: 'equity', label: t('wealth.equity'), color: 3 },
      ...(taxNaReason == null
        ? [
            {
              key: 'netWorthAfterTax' as const,
              label: t('wealth.colNetWorthAfterTax'),
              color: 4 as const,
            },
          ]
        : []),
    ],
    [taxNaReason, t],
  );
  const lastYear = years[years.length - 1].year;
  const xTickValues = useMemo(() => ticks(lastYear), [lastYear]);

  const moveOutLater = moveOutYear != null && moveOutYear > lastYear;
  return (
    <>
      <LineChart
        title={t('wealth.overTime')}
        description={t('wealth.netWorthCaption')}
        data-testid="chart-net-worth"
        data={data}
        series={series}
        xTickValues={xTickValues}
        markers={
          moveOutYear != null && moveOutYear <= lastYear
            ? [
                {
                  x: moveOutYear,
                  label: t('wealth.moveOut'),
                  testId: 'move-out-marker',
                },
              ]
            : []
        }
        formatters={{
          x: (n) =>
            n === 0 ? t('wealth.purchase') : t('wealth.chartYr', { n }),
          tooltipX: (n) =>
            n === 0 ? t('wealth.purchase') : t('wealth.chartYear', { n }),
          y: formatCompactCurrency,
          tooltipY: usd,
        }}
        tooltipExtras={(i) => {
          const y = years[i];
          return [
            {
              label: t('wealth.chartPropertyValue'),
              value: usd(y.propertyValue),
            },
            { label: t('wealth.chartLoanBalance'), value: usd(y.loanBalance) },
            {
              label: t('wealth.cumCashFlow'),
              value: usd(y.cumulativeCashFlow),
            },
            {
              label: t('wealth.cumTax'),
              value:
                y.cumulativeTaxEffect == null
                  ? '—'
                  : usd(y.cumulativeTaxEffect),
            },
          ];
        }}
      />
      {moveOutLater ? (
        <p data-testid="move-out-note" className="m-0 text-[12.5px] text-muted">
          {t('wealth.moveOutLater', { year: moveOutYear })}
        </p>
      ) : null}
    </>
  );
}
