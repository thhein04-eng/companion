import { act, cleanup, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { I18nProvider, useLocale, useT } from './i18n-provider';
import { LOCALE_STORAGE_KEY } from './locale';

function Probe() {
  const t = useT();
  const { setLocale } = useLocale();
  const [text, setText] = useState('');
  return (
    <div>
      <span data-testid="label">{t('nav.glossary')}</span>
      <input
        aria-label="draft"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button onClick={() => setLocale('my')}>my</button>
      <button onClick={() => setLocale('en')}>en</button>
    </div>
  );
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  document.documentElement.lang = '';
  vi.restoreAllMocks();
});

describe('I18nProvider', () => {
  it('starts English, switches, persists and syncs <html lang>', () => {
    render(
      <I18nProvider>
        <Probe />
      </I18nProvider>,
    );
    expect(screen.getByTestId('label').textContent).toBe('Glossary');
    expect(document.documentElement.lang).toBe('en');

    act(() => screen.getByText('my').click());
    expect(screen.getByTestId('label').textContent).not.toBe('Glossary');
    expect(document.documentElement.lang).toBe('my');
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('my');
    expect(screen.getByRole('status').textContent).toContain('မြန်မာ');
  });

  it('restores the saved choice on mount', () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, 'my');
    render(
      <I18nProvider>
        <Probe />
      </I18nProvider>,
    );
    expect(document.documentElement.lang).toBe('my');
  });

  it('does not remount children or lose input state on a switch (FR-003)', () => {
    render(
      <I18nProvider>
        <Probe />
      </I18nProvider>,
    );
    const input = screen.getByLabelText('draft') as HTMLInputElement;
    act(() => {
      input.focus();
    });
    act(() => {
      // controlled input: fire via React's value tracker
      const set = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!;
      set.call(input, '123');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => screen.getByText('my').click());
    expect(screen.getByLabelText('draft')).toBe(input);
    expect(input.value).toBe('123');
  });

  it('still works when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(
      <I18nProvider>
        <Probe />
      </I18nProvider>,
    );
    act(() => screen.getByText('my').click());
    expect(document.documentElement.lang).toBe('my');
  });
});
