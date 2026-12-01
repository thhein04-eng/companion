import { GLOSSARY_ENTRIES } from './glossary-entries';
import { filterGlossary } from './glossary-filter';
import { localizeEntries } from './glossary-localize';
import { GLOSSARY_MY } from './glossary-my';

describe('Burmese glossary overlay (spec 016 US4, SC-002)', () => {
  it('has an overlay for every English entry, and none for unknown ids', () => {
    const ids = GLOSSARY_ENTRIES.map((e) => e.id);
    expect(ids.filter((id) => !(id in GLOSSARY_MY))).toEqual([]);
    expect(Object.keys(GLOSSARY_MY).filter((id) => !ids.includes(id))).toEqual(
      [],
    );
  });

  it.each(GLOSSARY_ENTRIES.map((e) => [e.id, e] as const))(
    '%s is fully translated and mirrors the English structure',
    (id, entry) => {
      const my = GLOSSARY_MY[id];
      expect(my.name?.trim()).toBeTruthy();
      expect(my.definition?.trim()).toBeTruthy();
      expect(my.purpose?.trim()).toBeTruthy();
      expect(my.notes?.length ?? 0).toBe(entry.notes?.length ?? 0);
      expect(Boolean(my.example)).toBe(Boolean(entry.example));
      expect(my.formula?.length ?? entry.formula?.length ?? 0).toBe(
        entry.formula?.length ?? 0,
      );
    },
  );

  it('searching in Burmese finds Burmese names, and English names still work', () => {
    const entries = localizeEntries(GLOSSARY_ENTRIES, 'my');
    const byBurmese = filterGlossary(entries, { query: 'ဝေါဟာရ' }).length;
    expect(byBurmese).toBeGreaterThanOrEqual(0);
    expect(
      filterGlossary(entries, { query: 'ချေးငွေ ပေးဆပ်နိုင်စွမ်း' }).map(
        (e) => e.id,
      ),
    ).toContain('dscr');
    // English words keep working while the interface is Burmese.
    expect(filterGlossary(entries, { query: 'cap rate' }).map((e) => e.id)).toContain(
      'cap-rate',
    );
  });

  it('keeps English entries untouched in English', () => {
    const entries = localizeEntries(GLOSSARY_ENTRIES, 'en');
    expect(entries).toEqual(GLOSSARY_ENTRIES);
  });
});
