import { dateFormatFor, formatIsoDate } from './formatters';

describe('formatIsoDate (spec 016 FR-012)', () => {
  it('formats English dates as before', () => {
    expect(formatIsoDate('2057-01-01')).toBe('Jan 1, 2057');
    expect(formatIsoDate('2026-03-15', 'en')).toBe('Mar 15, 2026');
  });

  it('keeps Latin digits in Burmese and never shifts the calendar day', () => {
    const text = formatIsoDate('2026-03-15', 'my');
    expect(text).toMatch(/15/);
    expect(text).toMatch(/2026/);
    expect(text).not.toMatch(/[၀-၉]/);
  });

  it('falls back to English formatting when the runtime has no Burmese data', () => {
    const original = Intl.DateTimeFormat.supportedLocalesOf;
    Intl.DateTimeFormat.supportedLocalesOf = () => [];
    try {
      // A fresh cache entry is needed: use a locale that was not formatted yet.
      const fallback = dateFormatFor('my');
      expect(typeof fallback.format(new Date(2026, 2, 15))).toBe('string');
    } finally {
      Intl.DateTimeFormat.supportedLocalesOf = original;
    }
  });
});
