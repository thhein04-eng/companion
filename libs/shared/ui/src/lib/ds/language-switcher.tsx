'use client';

import {
  LOCALE_META,
  SUPPORTED_LOCALES,
  useLocale,
  useT,
  type Locale,
} from 'shared-i18n';
import { Button } from './button';
import { SegmentedControl } from './segmented-control';

const OPTIONS = SUPPORTED_LOCALES.map((value) => ({
  value,
  label: LOCALE_META[value].nativeName,
  lang: LOCALE_META[value].htmlLang,
}));

/**
 * The English / မြန်မာ switcher (spec 016 FR-002). Each option is named in its own script and
 * carries its own `lang`; arrow keys move the choice. The choice is applied by `I18nProvider`,
 * which also announces it to screen readers.
 */
export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  const t = useT();
  return (
    <SegmentedControl<Locale>
      label={t('language.switcherName')}
      value={locale}
      options={OPTIONS}
      onValueChange={setLocale}
      data-testid="language-switcher"
    />
  );
}

const SHORT: Record<Locale, string> = { en: 'EN', my: 'မြန်' };

/**
 * One-button form for the collapsed icon rail, where the two-option control would not fit. It
 * flips to the other language; its name says which language is on and which it will switch to.
 */
export function LanguageToggle() {
  const { locale, setLocale } = useLocale();
  const t = useT();
  const other: Locale = locale === 'en' ? 'my' : 'en';
  const label = `${t('language.label')}: ${LOCALE_META[locale].nativeName} → ${LOCALE_META[other].nativeName}`;
  return (
    <Button
      variant="icon"
      size="sm"
      aria-label={label}
      title={label}
      data-testid="language-toggle"
      onClick={() => setLocale(other)}
    >
      <span aria-hidden="true" className="text-[12px] font-semibold">
        {SHORT[locale]}
      </span>
    </Button>
  );
}
