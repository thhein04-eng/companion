# Contract: `shared-i18n` public API and switcher UI

## Public API (`libs/shared/i18n/src/index.ts`)

```ts
type Locale = 'en' | 'my';
const SUPPORTED_LOCALES: readonly Locale[];
const DEFAULT_LOCALE: 'en';
type MessageKey = /* union of all keys in the English catalogue */;

function detectLocale(input: { saved?: string | null; languages?: readonly string[] }): Locale;
function translate(locale: Locale, key: MessageKey, params?: Record<string, string | number>): string;

function I18nProvider(props: { children: ReactNode; initialLocale?: Locale }): JSX.Element;
function useLocale(): { locale: Locale; setLocale(l: Locale): void };
function useT(): (key: MessageKey, params?: Record<string, string | number>) => string;
```

**Behaviors**

- `detectLocale`: valid `saved` wins; else first entry of `languages` starting with `my` -> `my`, starting with `en` -> `en`; else `en`.
- `translate`: returns the locale string, else the `en` string, else the key; substitutes `{param}`; unknown params are left unreplaced.
- `setLocale`: updates context, writes `localStorage['companion.locale']` (errors ignored), sets `document.documentElement.lang`, announces change via a polite live region.
- Provider MUST NOT remount children on locale change (inputs/state preserved, FR-003).

## Language switcher (`shared-ui`)

- Rendered inside `AppShell` next to `ThemeSwitcher`, present in docked and drawer layouts (FR-002).
- Role: radio group / segmented control (reusing `@ui-sdk/react` behavior), options `English` and `မြန်မာ`, each with `lang` attribute set to its own language.
- Accessible name: `Language / ဘာသာစကား`. Selected option has `aria-checked=true`; arrow keys move selection; announced result "Language changed to English/မြန်မာ".
- Touch target >= 44px; reachable in <= 2 interactions on phone (open menu, choose).
- `data-testid="language-switcher"` and options `data-locale="en|my"` for e2e.

## Formatter contract (`shared-ui`)

`useFormatters()` returns the `Formatters` object for the active locale. Existing exports from `formatters.ts` remain as `en` defaults for non-React callers until migrated.

## Test contracts

1. Every `MessageKey` exists in `my` with identical placeholders.
2. `detectLocale` table tests (saved/invalid/`my-MM`/`en-GB`/`fr`/empty).
3. E2E: after choosing Burmese, `html[lang=my]`, nav labels Burmese, reload/navigate keep it, same computed values as English, `scrollWidth <= clientWidth` at 375px on every page, axe has no violations.
