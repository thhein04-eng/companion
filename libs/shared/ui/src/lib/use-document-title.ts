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
 * to English also restores the English title.
 */
export function useDocumentTitle(): void {
  const pathname = usePathname() ?? '';
  const { locale } = useLocale();
  const t = useT();
  const key = TITLE_KEYS[pathname.split('/')[1] ?? ''];

  useEffect(() => {
    if (!key) return;
    const wanted = `${t(key)} · ${t('app.name')}`;
    const apply = () => {
      if (document.title !== wanted) document.title = wanted;
    };
    apply();
    const titleEl = document.querySelector('title');
    if (!titleEl) return;
    const observer = new MutationObserver(apply);
    observer.observe(titleEl, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [locale, key, t]);
}
