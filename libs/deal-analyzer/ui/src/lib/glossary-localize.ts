import { useMemo } from 'react';
import { useLocale, type Locale } from 'shared-i18n';
import { GLOSSARY_ENTRIES } from './glossary-entries';
import { GLOSSARY_MY } from './glossary-my';
import type { GlossaryEntry } from './glossary-types';

/**
 * The entry in `locale`: Burmese text from the overlay where it exists, English otherwise. The
 * English name, abbreviation and aliases stay searchable in Burmese, so people can find a term
 * by the English word it is known by (spec 016 US4).
 */
export function localizeEntry(entry: GlossaryEntry, locale: Locale): GlossaryEntry {
  if (locale === 'en') return entry;
  const overlay = GLOSSARY_MY[entry.id];
  if (!overlay) return entry;
  return {
    ...entry,
    name: overlay.name ?? entry.name,
    definition: overlay.definition ?? entry.definition,
    purpose: overlay.purpose ?? entry.purpose,
    formula: overlay.formula ?? entry.formula,
    notes: overlay.notes ?? entry.notes,
    example: overlay.example ?? entry.example,
    aliases: [
      ...(overlay.aliases ?? []),
      ...(overlay.name ? [entry.name] : []),
      ...(entry.aliases ?? []),
    ],
  };
}

export function localizeEntries(
  entries: readonly GlossaryEntry[],
  locale: Locale,
): GlossaryEntry[] {
  return entries.map((e) => localizeEntry(e, locale));
}

/** Every glossary entry in the active language. */
export function useGlossaryEntries(): GlossaryEntry[] {
  const { locale } = useLocale();
  return useMemo(() => localizeEntries(GLOSSARY_ENTRIES, locale), [locale]);
}
