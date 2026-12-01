'use client';

import { useT } from 'shared-i18n';
import { useMemo } from 'react';
import type { RentalProjection } from 'deal-analyzer-calculations';
import {
  formatCompactCurrency,
  StackedBarChart,
  type SeriesDef,
} from '@companion/charts';
import { ChartNote } from './chart-note';
import { currency } from 'shared-ui';

const formatUsd = (value: number) => currency.format(value);

type Key = 'initialEquity' | 'principalPaid' | 'appreciation';

/**
 * Equity per loan year, split into initial equity (price − loan), principal paid down and
 * appreciation (US6, FR-011). Home value and loan balance appear in the tooltip and table.
 */
export function EquityBuildUpChart({
  projection,
}: {
  projection: RentalProjection;
}) {
  const t = useT();
  const { years, equityNaReason } = projection;
  const data = useMemo(
    () =>
      years.map((y) => ({
        x: y.x,
        initialEquity: y.initialEquity,
        principalPaid: y.principalPaid,
        appreciation: y.appreciation,
      })),
    [years],
  );
  const hasAppreciation = years.some((y) => (y.appreciation ?? 0) !== 0);
  const series = useMemo<SeriesDef<Key>[]>(
    () => [
      { key: 'initialEquity', label: t('rchart.initialEquity'), color: 1 },
      { key: 'principalPaid', label: t('rchart.principalPaid'), color: 3 },
      ...(hasAppreciation
        ? [
            {
              key: 'appreciation' as const,
              label: t('rchart.appreciation'),
              color: 4 as const,
            },
          ]
        : []),
    ],
    [hasAppreciation, t],
  );

  if (equityNaReason) {
    return (
      <ChartNote
        title={t('rchart.equityTitle')}
        message={equityNaReason}
        data-testid="chart-equity-na"
      />
    );
  }
  return (
    <StackedBarChart
      title={t('rchart.equityTitle')}
      data-testid="chart-equity"
      data={data}
      series={series}
      formatters={{ y: formatCompactCurrency, tooltipY: formatUsd }}
      tooltipExtras={(i) => [
        {
          label: t('rchart.homeValue'),
          value: formatUsd(years[i]?.homeValue ?? 0),
        },
        {
          label: t('rchart.loanBalance'),
          value: formatUsd(years[i]?.loanBalance ?? 0),
        },
      ]}
    />
  );
}
