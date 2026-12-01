import { detectLocale, isLocale } from './locale';

describe('detectLocale', () => {
  it.each([
    [{ saved: 'my' }, 'my'],
    [{ saved: 'en', languages: ['my-MM'] }, 'en'],
    [{ saved: 'fr', languages: ['my-MM'] }, 'my'],
    [{ languages: ['my-MM', 'en-US'] }, 'my'],
    [{ languages: ['en-GB'] }, 'en'],
    [{ languages: ['fr-FR', 'my'] }, 'my'],
    [{ languages: ['fr-FR'] }, 'en'],
    [{ languages: [] }, 'en'],
    [{}, 'en'],
    [undefined, 'en'],
    [{ saved: null }, 'en'],
  ])('%j -> %s', (input, expected) => {
    expect(detectLocale(input)).toBe(expected);
  });

  it('isLocale rejects unsupported values', () => {
    expect(isLocale('my')).toBe(true);
    expect(isLocale('fr')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});
