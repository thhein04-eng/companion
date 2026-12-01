'use client';

import { useT } from 'shared-i18n';
import { useMemo } from 'react';
import { computeSchedule, validateScenario } from 'shared-calculations';
import {
  compareHolds,
  projectExit,
  resolveExitAssumptions,
  validateExit,
  validateRental,
  validateWealth,
  type ExitProjection,
} from 'deal-analyzer-calculations';
import { useScenarios } from 'shared-data-access';
import {
  dealPayment,
  DealStrip,
  InputsMessage,
  PageHeader,
  percent2,
  PRO_FORMA_PROFILE,
  Section,
  SectionHeader,
} from 'shared-ui';
import { ExitAssumptionsPanel } from './exit-assumptions-panel';
import { ExitSummary } from './exit-summary';
import { HoldComparisonTable } from './hold-comparison-table';
import { ProFormaTable } from './pro-forma-table';
import { useExitEditor } from './use-exit-editor';

/**
 * The Hold & Exit Pro Forma page (spec 009), rendered at `/pro-forma`, on the spec 010 Deal
 * Strip: shared inputs live in the strip and sheet; hold, sale, growth and tax stay inline.
 */
export function ProFormaView() {
  const t = useT();
  const { activeScenario } = useScenarios();
  const { setExit, setGrowth, applyExampleRates, setTax } = useExitEditor();
  const rental = activeScenario.rental ?? null;

  const {
    validation,
    schedule,
    rentalErrors,
    projection,
    comparison,
    naMessage,
    naFix,
  } = useMemo(() => {
    const validation = validateScenario(activeScenario);
    const schedule = validation.valid
      ? computeSchedule(validation.scenario)
      : null;
    const rental = activeScenario.rental ?? null;
    const rentalErrors = rental ? validateRental(rental) : [];
    let projection: ExitProjection | null = null;
    let comparison: ExitProjection[] = [];
    let naMessage: string | null = null;
    let naFix = false;
    // Spec 009 contracts: the first reason that applies (reworded for spec 010 FR-024).
    if (!rental) naMessage = t('pf.addRent');
    else if (rentalErrors.length > 0) {
      naMessage = t('pf.fixRental');
      naFix = true;
    } else if (!validation.valid || !schedule) {
      naMessage = t('pf.fixLoan');
      naFix = true;
    } else {
      projection = projectExit(validation.scenario, schedule);
      naMessage = projection.naReason;
      naFix = naMessage?.startsWith('Fix') ?? false;
      if (projection.result)
        comparison = compareHolds(validation.scenario, schedule);
    }
    return {
      validation,
      schedule,
      rentalErrors,
      projection,
      comparison,
      naMessage,
      naFix,
    };
  }, [activeScenario, t]);

  const result = projection?.result ?? null;
  const payment = dealPayment(activeScenario, schedule);
  const errors = [
    ...(validation.valid ? [] : validation.errors),
    ...rentalErrors,
  ];

  return (
    <>
      <DealStrip
        profile={PRO_FORMA_PROFILE}
        headline={{
          label: t('pf.irr'),
          value: result?.preTax.irr.value ?? null,
          naReason: naMessage ?? result?.preTax.irr.naReason ?? null,
          format: (n) => percent2.format(n),
          betterWhen: 'higher',
        }}
        errors={errors}
        payment={payment}
      />
      <PageHeader
        eyebrow={t('da.analysisEyebrow')}
        title={t('pf.title')}
        lede={t('pf.lede')}
        note={t('wealth.note')}
      />

      {rental ? (
        <Section>
          <SectionHeader title={t('pf.assumptions')} />
          <ExitAssumptionsPanel
            rental={rental}
            errors={[
              ...validateExit(rental),
              ...validateWealth(rental),
              ...rentalErrors,
            ]}
            onExitChange={setExit}
            onGrowthChange={setGrowth}
            onExampleRates={applyExampleRates}
            onTaxChange={setTax}
          />
        </Section>
      ) : null}

      <Section>
        <SectionHeader title={t('pf.exit')} />
        {result ? (
          <ExitSummary result={result} />
        ) : (
          <InputsMessage
            data-testid="pro-forma-na"
            errors={errors}
            message={naMessage}
            fix={naFix}
          />
        )}
      </Section>

      {result && rental ? (
        <Section>
          <SectionHeader title={t('pf.compareHolds')} />
          <HoldComparisonTable
            projections={comparison}
            chosen={resolveExitAssumptions(rental).holdYears}
          />
        </Section>
      ) : null}

      {result ? (
        <Section>
          <SectionHeader title={t('pf.proForma')} />
          <ProFormaTable
            result={result}
            moveOutYear={projection?.moveOutYear ?? null}
          />
        </Section>
      ) : null}
    </>
  );
}
