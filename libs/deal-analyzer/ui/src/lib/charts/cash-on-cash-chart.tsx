'use client';

import { useT } from 'shared-i18n';
import { useMemo } from 'react';
import type { RentalProjection } from 'deal-analyzer-calculations';
import { LineChart, type SeriesDef } from '@companion/charts';
import { ChartNote } from './chart-note';

const percentAxis = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumFractionDigits: 1,
});
const percent2 = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
/** Cash-on-cash return per loan year, on the initial cash invested (US6, FR-011). */
export function CashOnCashChart({
  projection,
}: {
  projection: RentalProjection;
}) {
  const t = useT();
  const series: SeriesDef<'cashOnCash'>[] = [
    { key: 'cashOnCash', label: t('rchart.cocSeries'), color: 1 },
  ];
  const data = useMemo(
    () =>
      projection.years.map((y) => ({ x: y.year, cashOnCash: y.cashOnCash })),
    [projection],
  );
  if (projection.cashOnCashNaReason) {
    return (
      <ChartNote
        title={t('rchart.cocByYear')}
        message={projection.cashOnCashNaReason}
        data-testid="chart-cash-on-cash-na"
      />
    );
  }
  return (
    <LineChart
      title={t('rchart.cocByYear')}
      description={t('rchart.cocDesc')}
      data-testid="chart-cash-on-cash"
      data={data}
      series={series}
      yDomain="auto"
      formatters={{
        x: (year) => t('rchart.yr', { n: year }),
        y: (v) => percentAxis.format(v),
        tooltipY: (v) => percent2.format(v),
      }}
    />
  );
}
