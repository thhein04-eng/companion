'use client';

import { useT } from 'shared-i18n';
import { useMemo } from 'react';
import type { RentalProjection } from 'deal-analyzer-calculations';
import {
  formatCompactCurrency,
  LineChart,
  type SeriesDef,
} from '@companion/charts';
import { currency } from 'shared-ui';

const formatUsd = (value: number) => currency.format(value);

type Key = 'noi' | 'debtService' | 'cashFlow';

/**
 * Yearly NOI, debt service and cash flow over the loan term (US6, FR-011). Cash flow is the gap
 * between the other two; it steps up when PMI drops off and when the loan is paid off.
 */
export function RentalCashFlowChart({
  projection,
}: {
  projection: RentalProjection;
}) {
  const t = useT();
  const series: SeriesDef<Key>[] = [
    { key: 'noi', label: t('rchart.noi'), color: 1 },
    { key: 'debtService', label: t('rchart.debtService'), color: 2 },
    { key: 'cashFlow', label: t('rchart.cashFlow'), color: 3 },
  ];
  const data = useMemo(
    () =>
      projection.years.map((y) => ({
        x: y.year,
        noi: y.noi,
        debtService: y.debtService,
        cashFlow: y.cashFlow,
      })),
    [projection],
  );
  return (
    <LineChart
      title={t('rchart.cashFlowTitle')}
      description={t('rchart.cashFlowDesc')}
      data-testid="chart-rental-cash-flow"
      data={data}
      series={series}
      yDomain="auto"
      formatters={{
        x: (year) => t('rchart.yr', { n: year }),
        y: formatCompactCurrency,
        tooltipY: formatUsd,
      }}
    />
  );
}
