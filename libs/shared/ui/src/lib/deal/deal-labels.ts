'use client';

import { useMemo } from 'react';
import { tPlural, useT, type MessageKey } from 'shared-i18n';
import type { PaymentPart } from './page-profiles';

const PART_KEYS: Partial<Record<PaymentPart['field'], MessageKey>> = {
  principalAndInterest: 'payment.principalInterest',
  annualPropertyTax: 'payment.propertyTax',
  annualInsurance: 'payment.insurance',
  pmiAnnualRatePct: 'payment.pmi',
  monthlyHoa: 'payment.hoa',
};

/**
 * Translated names and display text for the shared deal inputs. The calculation libs keep
 * returning English labels and units ("30 yr", "2 units"); this is the presentation layer's
 * single place that turns them into the active language (Constitution II).
 */
export function useDealLabels() {
  const t = useT();
  // Memoised on `t` so callers can list these functions as effect dependencies.
  return useMemo(() => ({
    /** "Rate", "Rent", … for a `DealFieldKey` (also `total`). */
    fieldLabel: (key: string): string => t(`field.${key}` as MessageKey),
    /** The payment part's name by its field (the part's own `label` is English). */
    partLabel: (field: PaymentPart['field']): string =>
      t(PART_KEYS[field] ?? (`field.${field}` as MessageKey)),
    /** Translates the unit words in text such as "30 yr", "6 mo" or "$2,400 · 3 units". */
    localizeDisplay: (text: string): string =>
      text
        .replace(/(\d) yr\b/g, `$1 ${t('unit.yr')}`)
        .replace(/(\d) mo\b/g, `$1 ${t('unit.mo')}`)
        .replace(/(\d+) units?\b/g, (_, n: string) =>
          tPlural(t, 'unit.unitsCount', Number(n)),
        ),
  }), [t]);
}
