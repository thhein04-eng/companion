import { cleanup, render } from '@testing-library/react';
import { analyzeDeal } from 'deal-analyzer-calculations';
import {
  computeSchedule,
  DEFAULT_RENTAL_ASSUMPTIONS,
  type LoanScenario,
} from 'shared-calculations';
import { I18nProvider, LOCALE_STORAGE_KEY } from 'shared-i18n';
import { afterEach, describe, expect, it } from 'vitest';
import { DealMetrics } from './deal-metrics';
import { IncomeExpenseCard } from './income-expense-card';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

const scenario: LoanScenario = {
  id: 's',
  name: 'S',
  principal: 300_000,
  annualInterestRatePct: 7,
  termMonths: 360,
  startDate: '2027-01-01',
  paymentFrequency: 'monthly',
  homePrice: 400_000,
  downPayment: { percent: 25 },
  annualPropertyTax: 4_800,
  annualInsurance: 1_800,
  pmiAnnualRatePct: null,
  monthlyHoa: 150,
  extraPayments: [],
  principalIsOverridden: false,
  rental: { ...DEFAULT_RENTAL_ASSUMPTIONS, grossMonthlyRent: 3_200 },
};
const analysis = analyzeDeal(scenario, computeSchedule(scenario));

/** Every number the page shows ($1,234.56, 12.3%, 1.25×), in order. */
function numbers(locale: 'en' | 'my'): string[] {
  window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  const { container, unmount } = render(
    <I18nProvider>
      <DealMetrics analysis={analysis} />
      <IncomeExpenseCard analysis={analysis} />
    </I18nProvider>,
  );
  const text = container.textContent ?? '';
  unmount();
  return text.match(/[−-]?\$?\d[\d,]*(\.\d+)?[%×]?/g) ?? [];
}

describe('calculation results do not depend on the language (spec 016 FR-008, SC-003)', () => {
  it('shows exactly the same numbers in English and Burmese', () => {
    const english = numbers('en');
    const burmese = numbers('my');
    expect(english.length).toBeGreaterThan(8);
    expect(burmese).toEqual(english);
  });

  it('shows Latin digits only, never Burmese numerals, in Burmese', () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, 'my');
    const { container } = render(
      <I18nProvider>
        <DealMetrics analysis={analysis} />
      </I18nProvider>,
    );
    expect(container.textContent).not.toMatch(/[၀-၉]/);
  });
});
