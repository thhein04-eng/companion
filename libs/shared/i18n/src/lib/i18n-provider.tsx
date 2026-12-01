'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_LOCALE,
  LOCALE_META,
  LOCALE_STORAGE_KEY,
  detectLocale,
  type Locale,
} from './locale';
import { translate, type MessageKey, type MessageParams } from './translate';
import { translateText } from './translate-text';

export type TFunction = (key: MessageKey, params?: MessageParams) => string;

export type TextTranslator = (text: string) => string;

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TFunction;
  tx: TextTranslator;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function readSaved(): string | null {
  try {
    return window.localStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeSaved(locale: Locale): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Storage blocked (private mode): the choice just lasts for this page view.
  }
}

/** Visually hidden but announced by screen readers. */
const SR_ONLY: React.CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

/**
 * Holds the active language (spec 016 contracts/i18n-api.md). The first render is always
 * `initialLocale` so server and client markup match; the saved/browser choice is applied right
 * after mount. Children are never remounted on a switch, so inputs and state survive (FR-003).
 */
export function I18nProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [announcement, setAnnouncement] = useState('');

  // Sync `<html lang>` on every change except the first commit, where the detection effect below
  // writes the detected language directly. Writing the initial 'en' here would undo the pre-paint
  // script in the app layout and flip the Burmese font until detection lands.
  const langSynced = useRef(false);
  useEffect(() => {
    if (!langSynced.current) {
      langSynced.current = true;
      return;
    }
    document.documentElement.lang = LOCALE_META[locale].htmlLang;
  }, [locale]);

  useEffect(() => {
    const detected = detectLocale({
      saved: readSaved(),
      languages: navigator.languages ?? [navigator.language],
    });
    document.documentElement.lang = LOCALE_META[detected].htmlLang;
    setLocaleState(detected);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    writeSaved(next);
    setAnnouncement(
      translate(next, 'language.changedTo', {
        language: LOCALE_META[next].nativeName,
      }),
    );
  }, []);

  const t = useCallback<TFunction>(
    (key, params) => translate(locale, key, params),
    [locale],
  );

  const tx = useCallback<TextTranslator>(
    (text) => translateText(locale, text),
    [locale],
  );

  const value = useMemo(
    () => ({ locale, setLocale, t, tx }),
    [locale, setLocale, t, tx],
  );

  return (
    <I18nContext.Provider value={value}>
      {children}
      <div role="status" aria-live="polite" style={SR_ONLY}>
        {announcement}
      </div>
    </I18nContext.Provider>
  );
}

// Outside a provider (isolated component tests) behave as English with a no-op setter. One
// module-level object, so `t` stays the same between renders and effects keyed on it don't re-run.
const FALLBACK: I18nContextValue = {
  locale: DEFAULT_LOCALE,
  setLocale: () => undefined,
  t: (key, params) => translate(DEFAULT_LOCALE, key, params),
  tx: (text) => text,
};

function useI18n(): I18nContextValue {
  return useContext(I18nContext) ?? FALLBACK;
}

export function useLocale(): {
  locale: Locale;
  setLocale: (l: Locale) => void;
} {
  const { locale, setLocale } = useI18n();
  return { locale, setLocale };
}

export function useT(): TFunction {
  return useI18n().t;
}

/** Translates English prose from the calculation libs (messages, reasons); see `translateText`. */
export function useTx(): TextTranslator {
  return useI18n().tx;
}
