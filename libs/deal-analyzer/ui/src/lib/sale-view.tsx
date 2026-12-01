'use client';

import { useT } from 'shared-i18n';
import Link from 'next/link';
import { useMemo } from 'react';
import { computeSchedule, validateScenario } from 'shared-calculations';
import {
  analyzeSale,
  resolveSaleAssumptions,
  validateExit,
  validateRental,
  validateSale,
  validateWealth,
  type SaleAnalysis,
} from 'deal-analyzer-calculations';
import { useScenarios } from 'shared-data-access';
import {
  currency,
  dealPayment,
  DealStrip,
  InputsMessage,
  PageHeader,
  SALE_PROFILE,
  Section,
  SectionHeader,
} from 'shared-ui';
import { BreakEvenCard } from './break-even-card';
import { SaleAssumptionsPanel } from './sale-assumptions-panel';
import { SaleSummary } from './sale-summary';
import { SaleTaxPanel } from './sale-tax-panel';
import { useSaleEditor } from './use-sale-editor';

/**
 * The Sale Profit & Exit Analyzer page (spec 013), rendered at `/sale`, on the spec 010 Deal
 * Strip. Works with or without a rental: a non-rental sale has no cash flow.
 */
export function SaleView() {
  const t = useT();
  const { activeScenario } = useScenarios();
  const editor = useSaleEditor();
  const rental = activeScenario.rental ?? null;

  const { validation, schedule, rentalErrors, analysis, naMessage, naFix } =
    useMemo(() => {
      const validation = validateScenario(activeScenario);
      const schedule = validation.valid
        ? computeSchedule(validation.scenario)
        : null;
      const rental = activeScenario.rental ?? null;
      const rentalErrors = rental ? validateRental(rental) : [];
      let analysis: SaleAnalysis | null = null;
      let naMessage: string | null = null;
      let naFix = false;
      // contracts/sale-ui.md: the first reason that applies.
      if (!validation.valid || !schedule) {
        naMessage = t('sale.fixLoan');
        naFix = true;
      } else if (rentalErrors.length > 0) {
        naMessage = t('sale.fixRental');
        naFix = true;
      } else {
        analysis = analyzeSale(validation.scenario, schedule);
        naMessage = analysis.naReason;
        naFix = naMessage?.startsWith('Fix') ?? false;
      }
      return {
        validation,
        schedule,
        rentalErrors,
        analysis,
        naMessage,
        naFix,
      };
    }, [activeScenario, t]);

  const assumptions = resolveSaleAssumptions(activeScenario);
  const result = analysis?.result ?? null;
  const payment = dealPayment(activeScenario, schedule);
  const errors = [
    ...(validation.valid ? [] : validation.errors),
    ...rentalErrors,
  ];
  const panelErrors = [
    ...validateSale(activeScenario),
    ...(rental ? [...validateExit(rental), ...validateWealth(rental)] : []),
    ...rentalErrors,
  ];

  return (
    <>
      <DealStrip
        profile={SALE_PROFILE}
        headline={{
          label: t('sale.netProfit'),
          value: result?.totalNetProfit ?? null,
          naReason: naMessage,
          format: (n) => currency.format(n),
          betterWhen: 'higher',
        }}
        errors={errors}
        payment={payment}
      />
      <PageHeader
        eyebrow={t('da.analysisEyebrow')}
        title={t('sale.title')}
        lede={t('sale.lede')}
        note={t('wealth.note')}
      />

      <Section>
        <SectionHeader title={t('sale.assumptions')} />
        <SaleAssumptionsPanel
          assumptions={assumptions}
          rental={rental}
          errors={panelErrors}
          onExitMonthChange={editor.setExitMonth}
          onExitUnitChange={editor.setExitUnit}
          onAppreciationChange={editor.setAppreciation}
          onSellingCostsChange={editor.setSellingCosts}
          onGrowthChange={editor.setGrowth}
          onTaxChange={editor.setTax}
          onLandShareChange={editor.setLandShare}
        />
      </Section>

      <Section>
        <SectionHeader title={t('sale.result')} />
        {result ? (
          <SaleSummary result={result} unit={assumptions.exitUnit} />
        ) : (
          <InputsMessage
            data-testid="sale-na"
            errors={errors}
            message={naMessage}
            fix={naFix}
          />
        )}
      </Section>

      {result ? (
        <Section>
          <SectionHeader title={t('sale.breakEven')} />
          <BreakEvenCard result={result} />
        </Section>
      ) : null}

      {result && assumptions.tax.enabled ? (
        <Section>
          <SectionHeader title={t('sale.taxEstimate')} />
          <SaleTaxPanel result={result} />
        </Section>
      ) : null}

      <p className="m-0 text-small">
        <Link
          href="/pro-forma"
          className="text-accent underline-offset-2 hover:underline"
        >
          {t('sale.seeIrr')}
        </Link>
      </p>
    </>
  );
}
