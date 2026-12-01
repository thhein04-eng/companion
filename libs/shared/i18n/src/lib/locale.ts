/** Supported interface languages (spec 016 FR-001). Adding one = a catalogue + an entry here (FR-013). */
export const SUPPORTED_LOCALES = ['en', 'my'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

/** `localStorage` key holding the user's explicit choice (research D2). */
export const LOCALE_STORAGE_KEY = 'companion.locale';

export interface LocaleMeta {
  /** The language's name in its own script, shown in the switcher (FR-002). */
  nativeName: string;
  /** Value for `<html lang>`. */
  htmlLang: string;
  /** BCP-47 tag handed to `Intl`; `-u-nu-latn` forces Latin digits (research D4). */
  intlTag: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { nativeName: 'English', htmlLang: 'en', intlTag: 'en-US' },
  my: { nativeName: 'မြန်မာ', htmlLang: 'my', intlTag: 'my-MM-u-nu-latn' },
};

export function isLocale(value: unknown): value is Locale {
  return (
    typeof value === 'string' &&
    (SUPPORTED_LOCALES as readonly string[]).includes(value)
  );
}

export interface DetectInput {
  /** The value read from storage, if any. */
  saved?: string | null;
  /** `navigator.languages`, most preferred first. */
  languages?: readonly string[];
}

/**
 * A valid saved choice wins; otherwise the first browser language we support; otherwise English
 * (spec 016 FR-006).
 */
export function detectLocale({ saved, languages }: DetectInput = {}): Locale {
  if (isLocale(saved)) return saved;
  for (const tag of languages ?? []) {
    const primary = tag.toLowerCase().split('-')[0];
    if (isLocale(primary)) return primary;
  }
  return DEFAULT_LOCALE;
}
