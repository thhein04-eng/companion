'use client';

import { useMemo } from 'react';
import { useT } from 'shared-i18n';
import { buildYearlyPrincipalInterest } from 'amortization-calculations';
import type { AmortizationSchedule } from 'shared-calculations';
import {
  formatCompactCurrency,
  StackedBarChart,
  type SeriesDef,
} from '@companion/charts';
import { formatUsd } from './format';

type Key = 'principal' | 'extraPrincipal' | 'interest';

export interface PrincipalInterestChartProps {
  schedule: AmortizationSchedule;
  groupBy?: 'loanYear' | 'calendarYear';
}

/** Principal, extra principal and interest per year as stacked columns (US2, FR-002). */
export function PrincipalInterestChart({
  schedule,
  groupBy = 'loanYear',
}: PrincipalInterestChartProps) {
  const t = useT();
  const rows = useMemo(
    () => buildYearlyPrincipalInterest(schedule, { groupBy }),
    [schedule, groupBy],
  );
  const hasExtra = rows.some((r) => r.extraPrincipal > 0);
  const series = useMemo<SeriesDef<Key>[]>(
    () => [
      { key: 'principal', label: t('amort.principal'), color: 1 },
      ...(hasExtra
        ? [
            {
              key: 'extraPrincipal' as const,
              label: t('amort.extraPrincipal'),
              color: 3 as const,
            },
          ]
        : []),
      { key: 'interest', label: t('amort.interest'), color: 2 },
    ],
    [hasExtra, t],
  );

  return (
    <StackedBarChart
      title={t('amort.chartPrincipalInterest')}
      data-testid="chart-principal-interest"
      data={rows}
      series={series}
      formatters={{ y: formatCompactCurrency, tooltipY: formatUsd }}
    />
  );
}
