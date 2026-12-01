import { translate, type MessageKey } from './translate';

describe('translate', () => {
  it('returns the locale string', () => {
    expect(translate('en', 'nav.glossary')).toBe('Glossary');
    expect(translate('my', 'nav.glossary')).not.toBe('Glossary');
  });

  it('interpolates {params} and leaves unknown ones alone', () => {
    expect(translate('en', 'language.changedTo', { language: 'English' })).toBe(
      'Language changed to English',
    );
    expect(translate('en', 'language.changedTo')).toBe(
      'Language changed to {language}',
    );
  });

  it('falls back to the key when absent everywhere', () => {
    expect(translate('my', 'no.such.key' as MessageKey)).toBe('no.such.key');
  });
});
