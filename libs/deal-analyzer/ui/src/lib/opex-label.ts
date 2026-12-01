import type { TFunction } from 'shared-i18n';

/**
 * The display name of an operating-expense line. The calculation lib's own `label` is English
 * ("Vacancy (5%)"); known categories are rebuilt from the catalogue, custom expenses (named by
 * the user) are shown as typed.
 */
export function opexLabel(
  t: TFunction,
  line: { category: string; label: string },
): string {
  const pct = /\(([\d.]+)%\)/.exec(line.label)?.[1];
  switch (line.category) {
    case 'propertyTax':
      return t('opex.propertyTax');
    case 'insurance':
      return t('opex.insurance');
    case 'hoa':
      return t('opex.hoa');
    case 'vacancy':
      return pct == null ? t('opex.vacancy') : t('opex.vacancyPct', { pct });
    case 'management':
      return t('opex.managementPct', { pct: pct ?? '' });
    case 'maintenance':
      return t('opex.maintenancePct', { pct: pct ?? '' });
    case 'capex':
      return t('opex.capexPct', { pct: pct ?? '' });
    default:
      return line.label;
  }
}
