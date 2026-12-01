# Research: English & Burmese Language Support

## D1 - i18n mechanism

- **Decision**: Small in-repo i18n lib (`shared-i18n`): typed catalogues, `t()` with `{param}` interpolation, React context provider.
- **Rationale**: Spec requires a per-device preference with no URL prefix and no server. `next-intl`/`react-i18next` are optimised for locale-routed or server-rendered flows and add bundle and config weight; the need here is two locales and flat keys. Typed keys give compile-time safety; a parity test enforces completeness.
- **Alternatives**: `next-intl` with cookie-based locale (more machinery, server middleware not needed); `react-i18next` (runtime key lookup untyped, larger); locale-prefixed routes `/my/...` (rejected by spec assumption, breaks existing e2e URLs).

## D2 - Locale persistence and first paint

- **Decision**: `localStorage` key `companion.locale` (try/catch). Tiny inline script in `<head>` (same approach as `ThemePreferences`) sets `<html lang>` before hydration; the provider reads the same value on mount. Static HTML renders English, then the client switches; first-time detection uses `navigator.languages` (`my`/`my-MM` -> Burmese, else English).
- **Rationale**: Matches existing client-only preference pattern; satisfies Constitution III. A brief English-to-Burmese swap on first hydration is acceptable; `lang` and font class are correct pre-paint.
- **Alternatives**: Cookie read in server layout (removes flash but makes pages dynamic and adds server-visible state); URL param (rejected).

## D3 - Burmese font and layout

- **Decision**: Load Noto Sans Myanmar via `next/font/google` as `--font-myanmar`, applied through `html[lang="my"]` font stack fallback after Inter/Space Grotesk. Increase line-height for `my` (Burmese stacked diacritics clip at tight leading) and use `overflow-wrap:anywhere` on constrained text.
- **Rationale**: Inter/Space Grotesk lack Myanmar glyphs; system fallback varies by OS. Noto Sans Myanmar is consistent and already supported by `next/font`. `display: swap`, subset `myanmar`, loaded with `preload:false` so English users do not pay for it.
- **Alternatives**: System fonts only (inconsistent, Windows renders poorly); Padauk (less modern look).

## D4 - Number, currency, date formatting

- **Decision**: Replace module-level `Intl.NumberFormat('en-US')` constants with a locale-aware factory `getFormatters(locale)` using `en-US` / `my-MM-u-nu-latn` (Latin digits forced). `useFormatters()` hook exposes them. Currency stays USD.
- **Rationale**: Spec assumes standard digits in both languages; forcing `nu-latn` avoids mixed-digit input/output bugs and keeps number fields parseable. Dates localise month names via `Intl`.
- **Alternatives**: Burmese numerals (out of scope; breaks input parsing); keep en-US only (dates would stay English).
- **Open item**: Verify `Intl` Burmese data availability in the target browsers/Node ICU; fall back to `en-US` format if `my` is unsupported (covered by a unit test).

## D5 - Catalogue structure and completeness

- **Decision**: Flat dot-keys grouped by feature (`nav.*`, `amortization.*`, `deal.*`, `glossary.*`, `errors.*`). `en.ts` is `as const`; `MessageKey` derives from it; `my.ts` typed `Record<MessageKey,string>` so a missing key fails type-check. Vitest asserts same placeholders per key in both languages.
- **Rationale**: Delivers SC-002 (100% coverage) mechanically and FR-007 fallback as a safety net rather than the normal path.
- **Alternatives**: JSON files + loader (loses type safety); per-component inline translations (scatters content).

## D6 - Validation messages and non-component strings

- **Decision**: Calculation/validation libs keep returning stable error codes (not English prose); UI maps code -> catalogue key. Where libs currently return prose (e.g. `deal-errors.ts`, `validate-*`), add a code field and map in `shared-ui`, leaving numeric logic unchanged.
- **Rationale**: Keeps pure libs framework-free (Constitution I/II) and translation in the presentation layer.
- **Alternatives**: Pass `t` into validators (couples libs to i18n).

## D7 - Glossary and long-form content

- **Decision**: Glossary entries become catalogue data (`term`, `definition`, optional `formula` unchanged); Burmese definitions show the English term in parentheses where no standard Burmese term exists. Search matches both languages.
- **Rationale**: Spec US4. Formulas are language-neutral.
- **Alternatives**: Separate Burmese glossary page (duplicates structure).

## D8 - Page titles and metadata

- **Decision**: Static `metadata` stays English for crawlers; a small client hook syncs `document.title` and `<html lang>` on locale change using catalogue titles.
- **Rationale**: Metadata API is server-side and cannot read a client preference without cookies (D2). Acceptable for a tool app without SEO needs.

## D9 - Testing strategy

- **Decision**: Unit: catalogue parity/placeholders, fallback, detection, formatters (incl. `nu-latn`). Component: provider persistence, switcher a11y. E2E: switch -> persists across reload and navigation, inputs preserved, same computed values en vs my, no horizontal overflow at 375px, axe clean in `my`. Per the e2e memory note, run Playwright against a production build with `BASE_URL` on a non-3000 port.
- **Rationale**: Directly maps to SC-001..SC-006.

## D10 - Translation quality

- **Decision**: Draft Burmese strings are produced with the implementation and flagged for native-speaker review before release; a `docs` note lists financial terms with chosen Burmese equivalents.
- **Rationale**: Spec assumption; domain terms (DSCR, cap rate, amortization) lack standard Burmese equivalents.
