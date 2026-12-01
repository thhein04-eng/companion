import type { Locale } from './locale';
import { en, type MessageKey } from './messages/en';
import { my } from './messages/my';

export type { MessageKey };
export type MessageParams = Record<string, string | number>;

const CATALOGUES: Record<Locale, Partial<Record<MessageKey, string>>> = {
  en,
  my,
};

/** `t` for non-React callers and tests: always English. */
export const englishT = (key: MessageKey, params?: MessageParams): string =>
  translate('en', key, params);

/**
 * Look up `key` for `locale`: the locale's string, else English, else the key itself (FR-007).
 * `{name}` placeholders are replaced from `params`; unknown ones are left as written.
 */
export function translate(
  locale: Locale,
  key: MessageKey,
  params?: MessageParams,
): string {
  const template = CATALOGUES[locale]?.[key] ?? en[key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in params ? String(params[name]) : whole,
  );
}
