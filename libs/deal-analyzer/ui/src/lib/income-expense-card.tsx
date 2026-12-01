'use client';

import { useT } from 'shared-i18n';
import { opexLabel } from './opex-label';
import { useId, useState } from 'react';
import type { MonthlyAnnual } from 'shared-calculations';
import type { DealAnalysis } from 'deal-analyzer-calculations';
import { Tabs, TabsList, TabsTab } from '@ui-sdk/react/tabs';
import { Ripple, currency } from 'shared-ui';

export type IncomeExpensePeriod = 'monthly' | 'annual';

export interface IncomeExpenseCardProps {
  analysis: DealAnalysis;
  /** Controlled period; falls back to internal state when omitted. */
  period?: IncomeExpensePeriod;
  onPeriodChange?: (period: IncomeExpensePeriod) => void;
}

function Row({
  label,
  amount,
  testId,
  emphasis,
  indent,
}: {
  label: string;
  amount: number;
  testId?: string;
  emphasis?: boolean;
  indent?: boolean;
}) {
  return (
    <div
      data-testid={testId}
      className={`flex items-baseline justify-between py-1 ${emphasis ? 'font-semibold text-fg' : 'text-fg'} ${indent ? 'pl-3 text-sm' : ''}`}
    >
      <span>{label}</span>
      {/* `+ 0` normalizes -0 so a zero expense never renders as "-$0.00". */}
      <span className="num">{currency.format(amount + 0)}</span>
    </div>
  );
}

/**
 * "Rental Income vs. Operating Expenses" breakdown (FR-012). Purely
 * presentational: every figure comes precomputed from `analyzeDeal`.
 */
export function IncomeExpenseCard({
  analysis,
  period,
  onPeriodChange,
}: IncomeExpenseCardProps) {
  const t = useT();
  const titleId = useId();
  const [internalPeriod, setInternalPeriod] =
    useState<IncomeExpensePeriod>('monthly');
  const current = period ?? internalPeriod;
  const pick = (value: MonthlyAnnual) => value[current];

  const cashFlow = pick(analysis.cashFlow);
  const isNegative = cashFlow < 0;

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-[18px]"
    >
      <div className="flex items-center justify-between">
        <h3 id={titleId} className="font-display text-h3 font-semibold text-fg">
          {t('da.incomeExpenseTitle')}
        </h3>
        <Tabs
          value={current}
          onValueChange={(next) => {
            if (!next) return;
            setInternalPeriod(next as IncomeExpensePeriod);
            onPeriodChange?.(next as IncomeExpensePeriod);
          }}
        >
          <TabsList
            aria-label={t('da.breakdownPeriod')}
            className="flex gap-1 text-xs"
          >
            <TabsTab
              value="monthly"
              className="cursor-pointer rounded-sm border border-transparent px-2 py-0.5 text-muted hover:bg-sunk data-selected:border-ink data-selected:bg-ink data-selected:text-ink-fg"
            >
              {t('da.monthly')}
            </TabsTab>
            <TabsTab
              value="annual"
              className="cursor-pointer rounded-sm border border-transparent px-2 py-0.5 text-muted hover:bg-sunk data-selected:border-ink data-selected:bg-ink data-selected:text-ink-fg"
            >
              {t('da.annual')}
            </TabsTab>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex flex-col divide-y divide-line">
        <Row
          label={t('da.gsi')}
          amount={pick(analysis.grossScheduledIncome)}
          testId="row-gsi"
          emphasis
        />
        {analysis.unitBreakdown.length >= 2 ? (
          // The rent roll, one row per unit, with each unit's vacancy share (spec 012 FR-010).
          <ul
            aria-label={t('da.rentByUnit')}
            data-testid="unit-breakdown"
            className="m-0 list-none py-1 pl-0"
          >
            {analysis.unitBreakdown.map((unit) => {
              const k = current === 'annual' ? 12 : 1;
              return (
                <li
                  key={unit.id}
                  data-testid="row-unit"
                  className="flex items-baseline justify-between gap-3 py-0.5 pl-3 text-sm text-fg"
                >
                  <span className="min-w-0 truncate">
                    {unit.name}
                    <span className="text-muted">
                      {t('da.unitVacancy', {
                        pct: unit.ratePct,
                        amount: currency.format(unit.vacancy * k),
                      })}
                    </span>
                  </span>
                  <span className="num">{currency.format(unit.rent * k)}</span>
                </li>
              );
            })}
          </ul>
        ) : null}
        {analysis.income.reimbursements.monthly > 0 ? (
          // RUBS: the tenants' share of the utilities they're billed back (spec 012 FR-019).
          <Row
            label={t('da.rubs')}
            amount={pick(analysis.income.reimbursements)}
            testId="row-rubs"
          />
        ) : null}
        <div className="py-1">
          {analysis.operatingExpenses.map((line) => (
            <Row
              key={line.category}
              label={opexLabel(t, line)}
              amount={-pick(line)}
              testId={`row-${line.category}`}
              indent
            />
          ))}
        </div>
        <Row
          label={t('da.totalOpex')}
          amount={-pick(analysis.totalOperatingExpenses)}
          testId="row-total-opex"
        />
        <Row
          label={t('da.noi')}
          amount={pick(analysis.netOperatingIncome)}
          testId="row-noi"
          emphasis
        />
        <Row
          label={t('da.debtService')}
          amount={-pick(analysis.debtService)}
          testId="row-debt-service"
        />
        <div
          data-testid="row-cash-flow"
          className={`flex items-baseline justify-between py-1 font-semibold ${isNegative ? 'text-bad' : 'text-good'}`}
        >
          <span>{t('da.preTaxCashFlow')}</span>
          <span className="flex items-baseline gap-2 num">
            {isNegative ? (
              <span className="rounded bg-bad-soft px-1.5 text-xs font-medium">
                {t('da.negative')}
              </span>
            ) : null}
            <Ripple value={cashFlow}>{currency.format(cashFlow)}</Ripple>
          </span>
        </div>
      </div>

      {analysis.pmiDropPeriod != null ? (
        <p className="text-xs text-muted">
          {t('da.pmiImproves', { period: analysis.pmiDropPeriod })}
        </p>
      ) : null}
    </section>
  );
}
