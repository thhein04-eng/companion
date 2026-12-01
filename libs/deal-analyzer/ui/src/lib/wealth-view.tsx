'use client';

import { useT } from 'shared-i18n';
import { useMemo } from 'react';
import { computeSchedule, validateScenario } from 'shared-calculations';
import {
  projectWealth,
  validateRental,
  validateWealth,
  type WealthProjection,
  type WealthYear,
} from 'deal-analyzer-calculations';
import { useScenarios } from 'shared-data-access';
import {
  currency,
  dealPayment,
  DealStrip,
  InputsMessage,
  PageHeader,
  Section,
  SectionHeader,
  WEALTH_PROFILE,
} from 'shared-ui';
import { NetWorthChart } from './net-worth-chart';
import { useWealthEditor } from './use-wealth-editor';
import { WealthAssumptionsPanel } from './wealth-assumptions-panel';
import { WealthSummary } from './wealth-summary';
import { WealthTable } from './wealth-table';

/**
 * The Wealth Projection page (spec 008), rendered at `/wealth`. Shares the
 * scenario store with the other pages (spec 003 FR-004).
 */
export function WealthView() {
  const t = useT();
  const { activeScenario } = useScenarios();
  const { setWealth, setGrowth, applyTypicalRates } = useWealthEditor();
  const rental = activeScenario.rental ?? null;

  const { validation, schedule, rentalErrors, projection, naMessage, naFix } =
    useMemo(() => {
      const validation = validateScenario(activeScenario);
      const schedule = validation.valid
        ? computeSchedule(validation.scenario)
        : null;
      const rental = activeScenario.rental ?? null;
      const rentalErrors = rental ? validateRental(rental) : [];
      // Spec 008 FR-014: the first reason that applies, so the section never goes blank.
      let naMessage: string | null = null;
      let naFix = false;
      let projection: WealthProjection | null = null;
      if (!rental) {
        naMessage = t('wealth.addRent');
      } else if (rentalErrors.length > 0) {
        naMessage = t('wealth.fixRental');
        naFix = true;
      } else if (!validation.valid || !schedule) {
        naMessage = t('wealth.fixLoan');
        naFix = true;
      } else {
        projection = projectWealth(validation.scenario, schedule);
        naMessage = projection.naReason;
        naFix = naMessage?.startsWith('Fix') ?? false;
      }
      return {
        validation,
        schedule,
        rentalErrors,
        projection,
        naMessage,
        naFix,
      };
    }, [activeScenario, t]);

  const ready =
    projection?.years != null
      ? (projection as WealthProjection & { years: WealthYear[] })
      : null;

  const payment = dealPayment(activeScenario, schedule);
  const errors = [
    ...(validation.valid ? [] : validation.errors),
    ...rentalErrors,
  ];
  const horizon = ready?.years[ready.years.length - 1] ?? null;

  return (
    <>
      <DealStrip
        profile={WEALTH_PROFILE}
        headline={{
          label: t('wealth.netWorth'),
          value: horizon?.netWorth ?? null,
          naReason: naMessage,
          format: (n) => currency.format(n),
          betterWhen: 'higher',
        }}
        errors={errors}
        payment={payment}
      />
      <PageHeader
        eyebrow={t('da.analysisEyebrow')}
        title={t('wealth.title')}
        lede={t('wealth.lede')}
        note={t('wealth.note')}
      />

      {rental ? (
        <Section>
          <SectionHeader title={t('wealth.assumptionsTitle')} />
          <WealthAssumptionsPanel
            rental={rental}
            errors={[...validateWealth(rental), ...rentalErrors]}
            onWealthChange={setWealth}
            onGrowthChange={setGrowth}
            onTypicalRates={applyTypicalRates}
          />
        </Section>
      ) : null}

      <Section>
        <SectionHeader title={t('wealth.overTime')} />
        {ready ? (
          <>
            <WealthSummary projection={ready} />
            <NetWorthChart projection={ready} />
          </>
        ) : (
          <InputsMessage
            data-testid="wealth-na"
            errors={errors}
            message={naMessage}
            fix={naFix}
          />
        )}
      </Section>

      {ready ? (
        <Section>
          <SectionHeader title={t('wealth.yearByYear')} />
          <WealthTable
            projection={ready}
            hasExtraPayments={activeScenario.extraPayments.length > 0}
          />
        </Section>
      ) : null}
    </>
  );
}
