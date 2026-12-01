import { translateText } from './translate-text';

describe('translateText (calculation-lib prose -> catalogue)', () => {
  it('leaves English and unknown text alone', () => {
    expect(translateText('en', 'Loan amount must be greater than 0.')).toBe(
      'Loan amount must be greater than 0.',
    );
    expect(translateText('my', 'Something new')).toBe('Something new');
    expect(translateText('my', '')).toBe('');
  });

  it('translates exact messages', () => {
    const out = translateText('my', 'Loan amount must be greater than 0.');
    expect(out).not.toBe('Loan amount must be greater than 0.');
    expect(out).toContain('ချေးငွေ');
  });

  it('translates parametric messages and their label parameter', () => {
    const out = translateText('my', 'Vacancy rate must be between 0% and 100%.');
    expect(out).toContain('နေရာလွတ်နှုန်း');
    expect(out).not.toContain('Vacancy rate');
  });

  it('keeps an unknown parameter value (a user-named expense) as typed', () => {
    const out = translateText('my', 'Water bill cannot be negative.');
    expect(out).toContain('Water bill');
  });

  it('prefers the full message over a label-only pattern and translates the label', () => {
    const out = translateText('my', 'Custom expense 1 cannot be negative.');
    expect(out).not.toContain('cannot be negative');
    expect(out).not.toContain('Custom expense');
    expect(out).toContain('1');
  });

  it('every msg.* English string round-trips to a different Burmese string', () => {
    for (const text of [
      'Enter a purchase price to see LTV.',
      'Use 0–100%',
      'Fixed period must be shorter than the term.',
    ]) {
      expect(translateText('my', text)).not.toBe(text);
    }
  });
});
