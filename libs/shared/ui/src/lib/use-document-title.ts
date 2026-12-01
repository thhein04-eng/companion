'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useLocale, useT, type MessageKey } from 'shared-i18n';

/** Page title key per first path segment (matches each page's English `metadata.title`). */
const TITLE_KEYS: Record<string, MessageKey> = {
  amortization: 'amort.title',
  'deal-analyzer': 'da.title',
  financing: 'fin.title',
  wealth: 'wealth.title',
  'pro-forma': 'pf.title',
  sale: 'sale.title',
  sensitivity: 'sens.title',
  refinance: 'refi.title',
  glossary: 'glossary.title',
};

/**
 * Keeps `document.title` in the active language (spec 016 FR-009). Next sets the English title from
 * each page's static metadata; we set the translated page name (the English catalogue titles match
 * the metadata), and put it back whenever Next rewrites the title on navigation, so switching back
 * to English also restores the English title. `titleKey` overrides the route lookup, for pages
 * such as the 404 that have no route of their own.
 */
export function useDocumentTitle(titleKey?: MessageKey): void {
  const pathname = usePathname() ?? '';
  const { locale } = useLocale();
  const t = useT();
  const key = titleKey ?? TITLE_KEYS[pathname.split('/')[1] ?? ''];

  useEffect(() => {
    if (!key) return;
    const wanted = `${t(key)} · ${t('app.name')}`;
    const apply = () => {
      if (document.title !== wanted) document.title = wanted;
    };
    apply();
    // Watch the whole <head>: Next/React may insert a new <title> element on navigation rather
    // than rewrite the existing one, which an observer on a single node would miss.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [locale, key, t]);
}
