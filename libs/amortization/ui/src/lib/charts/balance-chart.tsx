'use client';

import { useMemo } from 'react';
import { useLocale, useT } from 'shared-i18n';
import { buildBalanceSeries } from 'amortization-calculations';
import type { AmortizationSchedule } from 'shared-calculations';
import {
  formatCompactCurrency,
  LineChart,
  type SeriesDef,
} from '@companion/charts';
import { formatMonthYear, formatUsd, formatYear, yearTicks } from './format';

export interface BalanceChartProps {
  schedule: AmortizationSchedule;
  /** The no-extra-payment schedule (`computeBaselineSchedule`); omit or `null` when there are no extras. */
  baseline?: AmortizationSchedule | null;
}

/** Remaining balance over time, with a muted baseline when extra payments exist (US1, FR-001). */
export function BalanceChart({ schedule, baseline = null }: BalanceChartProps) {
  const t = useT();
  const { locale } = useLocale();
  const data = useMemo(
    () => buildBalanceSeries(schedule, baseline),
    [schedule, baseline],
  );
  const series = useMemo<SeriesDef<'balance' | 'baseline'>[]>(
    () =>
      baseline
        ? [
            { key: 'balance', label: t('amort.withExtra'), color: 1 },
            {
              key: 'baseline',
              label: t('amort.baseline'),
              color: 'muted',
              emphasis: 'context',
            },
          ]
        : [{ key: 'balance', label: t('amort.balance'), color: 1 }],
    [baseline, t],
  );
  const lastPeriod = data.length - 1;
  const xTickValues = useMemo(() => yearTicks(lastPeriod), [lastPeriod]);

  return (
    <LineChart
      title={t('amort.chartBalance')}
      data-testid="chart-balance"
      data={data}
      series={series}
      xTickValues={xTickValues}
      formatters={{
        x: (n) => formatYear(data[n]?.date ?? '', locale),
        tooltipX: (n) =>
          n === 0
            ? t('chart.start')
            : formatMonthYear(data[n]?.date ?? '', locale),
        y: formatCompactCurrency,
        tooltipY: formatUsd,
      }}
    />
  );
}
