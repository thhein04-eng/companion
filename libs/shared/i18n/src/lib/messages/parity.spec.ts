import { SUPPORTED_LOCALES, LOCALE_META } from '../locale';
import { en } from './en';
import { my } from './my';

const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();

describe('catalogue parity (spec 016 SC-002)', () => {
  const keys = Object.keys(en);

  it('every English key exists in Burmese, non-empty', () => {
    const missing = keys.filter(
      (k) => !(my as Record<string, string>)[k]?.trim(),
    );
    expect(missing).toEqual([]);
  });

  it('Burmese defines no keys English lacks', () => {
    expect(Object.keys(my).filter((k) => !(k in en))).toEqual([]);
  });

  it('placeholders match per key', () => {
    const bad = keys.filter(
      (k) =>
        placeholders(en[k as keyof typeof en]).join() !==
        placeholders((my as Record<string, string>)[k]).join(),
    );
    expect(bad).toEqual([]);
  });

  it('uses Latin digits only: no Burmese numerals (spec 016 FR-012)', () => {
    const withBurmeseDigits = Object.entries(my).filter(([, text]) =>
      /[၀-၉]/.test(text),
    );
    expect(withBurmeseDigits.map(([key]) => key)).toEqual([]);
  });

  it('every supported locale has metadata (FR-013)', () => {
    for (const l of SUPPORTED_LOCALES) {
      expect(LOCALE_META[l].nativeName).toBeTruthy();
      expect(LOCALE_META[l].htmlLang).toBeTruthy();
      expect(LOCALE_META[l].intlTag).toBeTruthy();
    }
  });
});
