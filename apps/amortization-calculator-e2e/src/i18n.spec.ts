import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { skipSetupFor } from './helpers';

/**
 * Spec 016: English / Burmese interface (specs/016-i18n-burmese/quickstart.md).
 * The language is a per-device preference kept in localStorage under `companion.locale`.
 */

const ROUTES = [
  '/amortization',
  '/deal-analyzer',
  '/financing',
  '/wealth',
  '/pro-forma',
  '/sale',
  '/refinance',
  '/sensitivity',
  '/glossary',
];
const PHONE = { width: 375, height: 812 };
const DESKTOP = { width: 1280, height: 800 };
const BURMESE_CHARS = /[က-႟]/;

test.beforeEach(async ({ page }) => {
  await skipSetupFor(page);
});

const lang = (page: Page) =>
  page.evaluate(() => document.documentElement.lang);

/** The visible language switcher (docked menu on desktop, header on a phone). */
const switcher = (page: Page) =>
  page.locator('[data-testid="language-switcher"]:visible').first();

async function chooseLanguage(page: Page, name: 'English' | 'မြန်မာ') {
  // Below 420px the header shows a one-button toggle instead of the two-option control.
  const toggle = page.getByTestId('language-toggle').filter({ visible: true });
  if (await toggle.count()) {
    const want = name === 'English' ? 'en' : 'my';
    await expect(async () => {
      if ((await lang(page)) !== want) await toggle.first().click();
      expect(await lang(page)).toBe(want);
    }).toPass();
    return;
  }
  const radio = switcher(page).getByRole('radio', { name });
  // A press before React hydrates the server-rendered control does nothing.
  await expect(async () => {
    await radio.click();
    await expect(radio).toHaveAttribute('aria-checked', 'true', {
      timeout: 1000,
    });
  }).toPass();
}

test.describe('Language switcher (US1)', () => {
  test('switches the interface to Burmese and back without losing the payment (SC-001, FR-003)', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto('/amortization');
    const total = page.locator('[data-chip="total"]').first();
    await expect(total).toBeVisible();
    const before = (await total.textContent()) ?? '';
    expect(before).toMatch(/\d/);

    await chooseLanguage(page, 'မြန်မာ');
    expect(await lang(page)).toBe('my');
    await expect(
      page.getByRole('heading', { level: 1 }),
    ).toContainText(BURMESE_CHARS);
    await expect(
      page.getByTestId('nav-glossary'),
    ).toContainText('ဝေါဟာရ');

    const numbers = (text: string) => text.match(/[\d,.]+/g)?.join('|');
    expect(numbers((await total.textContent()) ?? '')).toBe(numbers(before));

    await chooseLanguage(page, 'English');
    expect(await lang(page)).toBe('en');
    await expect(page.getByTestId('nav-glossary')).toHaveText('Glossary');
  });

  test('the switcher is reachable in one interaction on a phone (SC-001)', async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto('/amortization');
    await expect(
      page.getByTestId('language-toggle').filter({ visible: true }),
    ).toBeVisible();
    await chooseLanguage(page, 'မြန်မာ');
    expect(await lang(page)).toBe('my');
  });

  test('is operable from the keyboard and announces the change', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto('/amortization');
    const english = switcher(page).getByRole('radio', { name: 'English' });
    await expect(async () => {
      await english.focus();
      await page.keyboard.press('ArrowRight');
      expect(await lang(page)).toBe('my');
    }).toPass();
    await expect(
      page.getByRole('status').filter({ hasText: 'မြန်မာ' }),
    ).toHaveCount(1);
  });
});

test.describe('Remembered choice (US2)', () => {
  test('persists across reload and navigation (SC-004)', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto('/amortization');
    await chooseLanguage(page, 'မြန်မာ');
    await page.reload();
    expect(await lang(page)).toBe('my');
    await page.getByTestId('nav-wealth').click();
    await expect(page).toHaveURL(/\/wealth/);
    expect(await lang(page)).toBe('my');
    await expect(page.getByTestId('nav-wealth')).toContainText(BURMESE_CHARS);
  });

  test('stored choice wins over the browser language', async ({ page }) => {
    await page.addInitScript(() =>
      window.localStorage.setItem('companion.locale', 'en'),
    );
    await page.goto('/amortization');
    expect(await lang(page)).toBe('en');
  });
});

test.describe('First visit follows the browser language (US2, FR-006)', () => {
  test.use({ locale: 'my-MM' });
  test('a Burmese browser starts in Burmese', async ({ page }) => {
    await page.goto('/amortization');
    await expect.poll(() => lang(page)).toBe('my');
  });
});

test.describe('Other browser languages start in English', () => {
  test.use({ locale: 'fr-FR' });
  test('fr-FR falls back to English', async ({ page }) => {
    await page.goto('/amortization');
    await expect.poll(() => lang(page)).toBe('en');
  });
});

test.describe('Layout and accessibility in Burmese (US3, SC-005, SC-006)', () => {
  test.beforeEach(async ({ page }) => {
    // Start in Burmese unless a test has already chosen otherwise (so a reload keeps its choice).
    await page.addInitScript(() => {
      if (!window.localStorage.getItem('companion.locale')) {
        window.localStorage.setItem('companion.locale', 'my');
      }
    });
    // The switcher animates its checked item; scan the settled colors, not mid-transition ones.
    await page.emulateMedia({ reducedMotion: 'reduce' });
  });

  for (const route of ROUTES) {
    test(`${route}: no horizontal overflow at phone width`, async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto(route);
      await expect.poll(() => lang(page)).toBe('my');
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        BURMESE_CHARS,
      );
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
    });

    test(`${route}: no WCAG A/AA violations in Burmese`, async ({ page }) => {
      await page.setViewportSize(DESKTOP);
      await page.goto(route);
      await expect.poll(() => lang(page)).toBe('my');
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test('the same inputs give the same payment in both languages (SC-003)', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto('/amortization');
    await expect.poll(() => lang(page)).toBe('my');
    const total = page.locator('[data-chip="total"]').first();
    const burmese = ((await total.textContent()) ?? '').match(/[\d,.]+/g);
    await page.evaluate(() =>
      window.localStorage.setItem('companion.locale', 'en'),
    );
    await page.reload();
    await expect.poll(() => lang(page)).toBe('en');
    const english = ((await total.textContent()) ?? '').match(/[\d,.]+/g);
    expect(burmese).toEqual(english);
  });

  test('the glossary is in Burmese, and English words still find terms (US4)', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto('/glossary');
    await expect.poll(() => lang(page)).toBe('my');
    const entries = page.locator('article[data-testid^="glossary-entry-"]');
    await expect(entries.first()).toBeVisible();
    const total = await entries.count();
    expect(total).toBeGreaterThan(80);
    // Every entry heading is Burmese (an abbreviation like "(DSCR)" may follow).
    const headings = await entries.locator('h3').allTextContents();
    expect(headings.filter((h) => !BURMESE_CHARS.test(h))).toEqual([]);
    // The English name still finds the entry.
    await page.getByRole('searchbox').fill('cap rate');
    await expect(
      page.getByTestId('glossary-entry-cap-rate'),
    ).toBeVisible();
  });
});

