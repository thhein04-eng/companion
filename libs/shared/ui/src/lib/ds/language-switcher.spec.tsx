import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nProvider, LOCALE_STORAGE_KEY } from 'shared-i18n';
import { LanguageSwitcher, LanguageToggle } from './language-switcher';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  document.documentElement.lang = '';
});

function renderSwitcher() {
  return render(
    <I18nProvider>
      <LanguageSwitcher />
    </I18nProvider>,
  );
}

describe('LanguageSwitcher (spec 016 FR-002, FR-011)', () => {
  it('is a labelled radio group with each language named in its own script', () => {
    renderSwitcher();
    expect(
      screen.getByRole('radiogroup', { name: 'Language / ဘာသာစကား' }),
    ).toBeTruthy();
    const english = screen.getByRole('radio', { name: 'English' });
    const burmese = screen.getByRole('radio', { name: 'မြန်မာ' });
    expect(english.getAttribute('lang')).toBe('en');
    expect(burmese.getAttribute('lang')).toBe('my');
    expect(english.getAttribute('aria-checked')).toBe('true');
  });

  it('switches language by click and persists it', () => {
    renderSwitcher();
    act(() => screen.getByRole('radio', { name: 'မြန်မာ' }).click());
    expect(
      screen.getByRole('radio', { name: 'မြန်မာ' }).getAttribute('aria-checked'),
    ).toBe('true');
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('my');
    expect(document.documentElement.lang).toBe('my');
    expect(screen.getByRole('status').textContent).toContain('မြန်မာ');
  });

  it('is operable from the keyboard with arrow keys', () => {
    renderSwitcher();
    const english = screen.getByRole('radio', { name: 'English' });
    act(() => english.focus());
    fireEvent.keyDown(english, { key: 'ArrowRight' });
    expect(document.documentElement.lang).toBe('my');
    const burmese = screen.getByRole('radio', { name: 'မြန်မာ' });
    fireEvent.keyDown(burmese, { key: 'ArrowLeft' });
    expect(document.documentElement.lang).toBe('en');
  });
});

describe('LanguageToggle (collapsed rail)', () => {
  it('names the current language and the one it will switch to, then flips', () => {
    render(
      <I18nProvider>
        <LanguageToggle />
      </I18nProvider>,
    );
    const button = screen.getByRole('button', {
      name: 'Language: English → မြန်မာ',
    });
    act(() => button.click());
    expect(document.documentElement.lang).toBe('my');
    expect(
      screen.getByRole('button', { name: /မြန်မာ → English/ }),
    ).toBeTruthy();
  });
});
