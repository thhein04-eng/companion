import { onePercentRatio, type DealAnalysis } from 'deal-analyzer-calculations';
import { useT } from 'shared-i18n';
import { currency, percent1, percent2 } from 'shared-ui';
import { MetricCard } from './metric-card';

export interface DealMetricsProps {
  analysis: DealAnalysis;
}

/**
 * Cap rate plus the 1% and 50% rules of thumb (spec 002 User Story 3), as three cards of one
 * design in an even row (spec 011 US3).
 */
export function DealMetrics({ analysis }: DealMetricsProps) {
  const t = useT();
  const perMonth = (n: number) =>
    t('da.perMonth', { amount: currency.format(n) });
  const { capRate, onePercentRule: one, fiftyPercentRule: fifty } = analysis;
  const oneRatio = one ? onePercentRatio(one) : null;
  const housing = analysis.netHousingCost;
  // House-hack: the rules judge the property at full rent (spec 012 FR-015).
  const fullRentNote = analysis.view != null ? t('da.fullRentNote') : '';
  return (
    <div
      data-testid="deal-metrics"
      className={`grid grid-cols-1 items-stretch gap-[var(--space-grid)] ${
        housing ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'
      }`}
    >
      {housing ? (
        <MetricCard
          data-testid="net-housing-cost"
          glossaryId="net-housing-cost"
          label={t('da.netHousing')}
          info={t('da.netHousingInfo')}
          value={perMonth(Math.max(housing.monthly, 0))}
          rippleValue={housing.monthly}
          status={housing.monthly <= 0 ? 'pass' : 'info'}
          explanation={
            housing.monthly <= 0
              ? t('da.liveFree', { amount: currency.format(-housing.monthly) })
              : t('da.whileLiving')
          }
        />
      ) : null}
      <MetricCard
        data-testid="cap-rate"
        glossaryId="cap-rate"
        label={t('da.capRate')}
        info={t('da.capRateInfo')}
        value={
          capRate.value != null ? percent2.format(capRate.value) : t('da.na')
        }
        rippleValue={capRate.value}
        status={capRate.value != null ? 'info' : 'na'}
        explanation={capRate.naReason ?? t('da.independentFinancing')}
      />
      <MetricCard
        data-testid="rule-1-rule"
        glossaryId="one-percent-rule"
        label={t('da.rule1')}
        info={t('da.rule1Info')}
        value={oneRatio != null ? percent2.format(oneRatio) : t('da.na')}
        rippleValue={oneRatio}
        status={one ? (one.pass ? 'pass' : 'fail') : 'na'}
        explanation={
          one
            ? t('da.rule1Explain', {
                rent: currency.format(one.actualRent),
                target: currency.format(one.targetRent),
                note: fullRentNote,
              })
            : t('da.rule1NoPrice')
        }
      />
      <MetricCard
        data-testid="rule-50-rule"
        glossaryId="fifty-percent-rule"
        label={t('da.rule50')}
        info={t('da.rule50Info')}
        value={fifty ? percent1.format(fifty.opexRatio) : t('da.na')}
        rippleValue={fifty?.opexRatio ?? null}
        status={fifty ? (fifty.withinRule ? 'pass' : 'fail') : 'na'}
        explanation={
          fifty
            ? t('da.rule50Explain', {
                amount: currency.format(fifty.estimatedMonthlyCashFlow),
                note: fullRentNote,
              })
            : t('da.rule50NoRent')
        }
      />
    </div>
  );
}
