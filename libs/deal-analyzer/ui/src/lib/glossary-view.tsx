'use client';

import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { tPlural, useT, type MessageKey } from 'shared-i18n';
import { PageHeader, Section, SectionHeader } from 'shared-ui';
import { GlossaryEntryCard } from './glossary-entry-card';
import { useGlossaryEntries } from './glossary-localize';
import { GLOSSARY_ENTRIES } from './glossary-entries';
import { filterGlossary } from './glossary-filter';
import { GLOSSARY_CATEGORIES, type GlossaryCategoryId } from './glossary-types';

type CategoryChoice = GlossaryCategoryId | 'all';

const chip = (active: boolean) =>
  `cursor-pointer rounded-full border px-3 py-1 text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
    active
      ? 'border-accent bg-accent-soft font-medium text-fg'
      : 'border-line bg-surface text-muted hover:bg-sunk'
  }`;

/**
 * The Glossary & Formulas page (spec 015), rendered at `/glossary`. Static content: no scenario
 * data is read or stored. Search and category filter are local state; `#id` deep-links highlight
 * one entry.
 */
export function GlossaryView() {
  const t = useT();
  const entries = useGlossaryEntries();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryChoice>('all');
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const searchId = useId();

  const results = useMemo(
    () => filterGlossary(entries, { query, category }),
    [entries, query, category],
  );

  // Deep link: on load and on hashchange, highlight the entry and clear a filter that hides it.
  const applyHash = useCallback(() => {
    const id = decodeURIComponent(window.location.hash.replace(/^#/, ''));
    // Ids are the same in every language, so a locale switch does not re-run this and reset filters.
    if (id && GLOSSARY_ENTRIES.some((e) => e.id === id)) {
      setQuery('');
      setCategory('all');
      setHighlightId(id);
    } else {
      setHighlightId(null);
    }
  }, []);

  useEffect(() => {
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, [applyHash]);

  useEffect(() => {
    if (!highlightId) return;
    document
      .getElementById(highlightId)
      ?.scrollIntoView?.({ block: 'start', behavior: 'auto' });
  }, [highlightId]);

  const clearSearch = () => {
    setQuery('');
    setCategory('all');
  };

  const total = results.length;
  const summary =
    total === 0
      ? t('glossary.noMatch', { query: query.trim() })
      : tPlural(t, 'glossary.count', total);

  return (
    <>
      <PageHeader
        eyebrow={t('glossary.eyebrow')}
        title={t('glossary.title')}
        lede={t('glossary.lede')}
        note={t('glossary.note')}
      />

      <Section>
        <div className="flex flex-col gap-3">
          <label htmlFor={searchId} className="text-[14px] font-medium text-fg">
            {t('glossary.search')}
          </label>
          <div className="flex gap-2">
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('glossary.placeholder')}
              autoComplete="off"
              className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="h-10 cursor-pointer rounded-lg border border-line bg-surface px-3 text-[14px] text-fg hover:bg-sunk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {t('glossary.clear')}
              </button>
            ) : null}
          </div>
          <div
            role="group"
            aria-label={t('glossary.filterByCategory')}
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={category === 'all'}
              className={chip(category === 'all')}
              onClick={() => setCategory('all')}
            >
              {t('glossary.all')}
            </button>
            {GLOSSARY_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={category === c.id}
                className={chip(category === c.id)}
                onClick={() => setCategory(c.id)}
              >
                {t(`glossary.cat.${c.id}` as MessageKey)}
              </button>
            ))}
          </div>
          <p
            role="status"
            data-testid="glossary-count"
            className="m-0 text-small text-muted"
          >
            {summary}
          </p>
        </div>
      </Section>

      {total === 0 ? (
        <Section>
          <div
            data-testid="glossary-empty"
            className="flex flex-col items-start gap-2 rounded-xl border border-line bg-surface p-[18px]"
          >
            <p className="m-0 text-fg">{t('glossary.tryDifferent')}</p>
            <button
              type="button"
              onClick={clearSearch}
              className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-1.5 text-[14px] text-fg hover:bg-sunk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {t('glossary.clearSearch')}
            </button>
          </div>
        </Section>
      ) : (
        GLOSSARY_CATEGORIES.map((c) => {
          const inCategory = results.filter((e) => e.category === c.id);
          if (inCategory.length === 0) return null;
          return (
            <Section key={c.id} aria-labelledby={`glossary-cat-${c.id}`}>
              <SectionHeader
                id={`glossary-cat-${c.id}`}
                title={t(`glossary.cat.${c.id}` as MessageKey)}
              />
              <div className="flex flex-col gap-4">
                {inCategory.map((e) => (
                  <GlossaryEntryCard
                    key={e.id}
                    entry={e}
                    highlighted={e.id === highlightId}
                  />
                ))}
              </div>
            </Section>
          );
        })
      )}
    </>
  );
}
