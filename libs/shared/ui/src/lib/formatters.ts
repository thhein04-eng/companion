import { LOCALE_META, useLocale, type Locale } from 'shared-i18n';

/**
 * The one set of display formatters both features use (spec 003 FR-012).
 * Formatting only — calculation rounding lives in `shared-calculations`.
 */

/** `$1,234.56` */
export const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function percent(digits: number): Intl.NumberFormat {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** `12.3%` */
export const percent1 = percent(1);

/** `12.34%` */
export const percent2 = percent(2);

/** `Jan 1, 2057` */
export const dateMedium = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
});

const dateFormats = new Map<string, Intl.DateTimeFormat>();

/**
 * The medium date format for a locale. Digits stay Latin in every language (spec 016 FR-012);
 * if the runtime has no data for the locale, falls back to English formatting.
 */
export function dateFormatFor(locale: Locale): Intl.DateTimeFormat {
  const cached = dateFormats.get(locale);
  if (cached) return cached;
  const tag = LOCALE_META[locale].intlTag;
  const supported = Intl.DateTimeFormat.supportedLocalesOf([tag]).length > 0;
  const format = supported
    ? new Intl.DateTimeFormat(tag, { dateStyle: 'medium' })
    : dateMedium;
  dateFormats.set(locale, format);
  return format;
}

/**
 * Formats an ISO `YYYY-MM-DD` date as a local calendar date (no timezone shift), in English unless
 * a locale is given.
 */
export function formatIsoDate(isoDate: string, locale: Locale = 'en'): string {
  return dateFormatFor(locale).format(new Date(`${isoDate}T00:00:00`));
}

/** `formatIsoDate` bound to the active language. */
export function useFormatIsoDate(): (isoDate: string) => string {
  const { locale } = useLocale();
  return (isoDate) => formatIsoDate(isoDate, locale);
}

/** `—` for a missing value, otherwise the formatted value. */
export function orDash(
  value: number | null,
  format: (v: number) => string,
): string {
  return value == null ? '—' : format(value);
}
