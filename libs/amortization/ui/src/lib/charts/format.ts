import { LOCALE_META, type Locale } from 'shared-i18n';

/** Shared formatters for the amortization chart presets (en-US, matching feature 001's FR-013). */
export const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});
export const formatUsd = (value: number) => usd.format(value);

const cache = new Map<string, Intl.DateTimeFormat>();

/** A UTC date formatter in the locale (Latin digits); English formatting if the runtime lacks the locale. */
function dateFormat(
  locale: Locale,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${locale}:${JSON.stringify(options)}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const tag = LOCALE_META[locale].intlTag;
  const use = Intl.DateTimeFormat.supportedLocalesOf([tag]).length
    ? tag
    : 'en-US';
  const format = new Intl.DateTimeFormat(use, { ...options, timeZone: 'UTC' });
  cache.set(key, format);
  return format;
}

/** `'2027-01-01'` → `'Jan 2027'`. */
export const formatMonthYear = (iso: string, locale: Locale = 'en') =>
  iso
    ? dateFormat(locale, { month: 'short', year: 'numeric' }).format(
        new Date(`${iso}T00:00:00Z`),
      )
    : '';
/** `'2027-01-01'` → `'2027'`. */
export const formatYear = (iso: string, locale: Locale = 'en') =>
  iso
    ? dateFormat(locale, { year: 'numeric' }).format(
        new Date(`${iso}T00:00:00Z`),
      )
    : '';

/** Evenly spaced whole-year ticks (multiples of 12·k periods), at most `maxTicks`. */
export function yearTicks(lastPeriod: number, maxTicks = 8): number[] {
  const years = Math.max(1, Math.ceil(lastPeriod / 12));
  const k = Math.max(1, Math.ceil(years / (maxTicks - 1)));
  const ticks: number[] = [];
  for (let p = 0; p <= lastPeriod; p += 12 * k) ticks.push(p);
  return ticks;
}
