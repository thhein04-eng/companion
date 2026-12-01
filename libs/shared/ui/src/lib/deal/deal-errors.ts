import {
  DEAL_FIELD_LABELS,
  type DealFieldKey,
  type FieldError,
} from 'shared-calculations';
import type { MessageKey } from 'shared-i18n';

/** Sheet group order (Property → Loan → Monthly costs → Rental), for "first invalid" (FR-023). */
const ORDER = Object.keys(DEAL_FIELD_LABELS) as DealFieldKey[];

/** The errors on shared inputs the sheet can fix, in sheet order. Page-only errors are left out. */
export function dealErrors(
  errors: FieldError[],
): (FieldError & { key: DealFieldKey })[] {
  // Only fields the sheet shows: the shared inputs plus the rental panel's custom expenses.
  // Growth, wealth, exit and DSCR inputs are page-only, so they are never routed to the sheet.
  const rank = (field: string) => {
    const i = ORDER.indexOf(field as DealFieldKey);
    if (i >= 0) return i;
    // The rent roll (spec 012 R7): unit and move-out errors sit with Rent.
    if (field.startsWith('rental.units') || field === 'rental.moveOutYears') {
      return ORDER.indexOf('rental.grossMonthlyRent');
    }
    return field.startsWith('rental.customExpenses') ? ORDER.length : -1;
  };
  return errors
    .filter((e) => rank(e.field) >= 0)
    .sort((a, b) => rank(a.field) - rank(b.field))
    .map((e) => ({
      ...e,
      key: (ORDER.includes(e.field as DealFieldKey)
        ? e.field
        : 'rental.grossMonthlyRent') as DealFieldKey,
    }));
}

/** Catalogue key of "Rate" for a shared field, or a readable fallback for nested rental fields. */
export function errorLabelKey(field: string): MessageKey {
  if (field.startsWith('rental.units') || field === 'rental.moveOutYears') {
    return 'field.rentRoll';
  }
  return field in DEAL_FIELD_LABELS
    ? (`field.${field}` as MessageKey)
    : 'field.rentalInput';
}
