# Tasks: English & Burmese Language Support

**Input**: Design documents from `/specs/016-i18n-burmese/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/i18n-api.md, quickstart.md

**Tests**: Included. The spec's success criteria (catalogue parity, value parity, persistence, overflow, a11y) are test-verifiable and Constitution I/IV/quality gates require them.

**Organization**: Grouped by user story. US1 is the MVP; strings are migrated page by page so each slice ships a working switcher.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: parallelizable (different files, no dependency on incomplete tasks)
- **[Story]**: US1-US4 from spec.md
- Run all work from `.claude/worktrees/016-i18n-burmese`; run tasks through `pnpm nx ...`

## Phase 1: Setup

- [x] T001 Generate the `shared-i18n` lib with the Nx generator (`pnpm nx g @nx/js:lib` in `libs/shared/i18n`, Vitest, same tags/boundaries as other `libs/shared/*`), add the `shared-i18n` path alias in `tsconfig.base.json`, and confirm `@nx/enforce-module-boundaries` allows `shared-ui`, `amortization-ui`, `deal-analyzer-ui`, `shared-charts` and the app to depend on it but not the calculation libs
- [x] T002 [P] Add `libs/shared/i18n/README.md` describing purpose, public API and how to add a locale (FR-013)

---

## Phase 2: Foundational (blocks all stories)

- [x] T003 [P] Define `Locale`, `SUPPORTED_LOCALES`, `DEFAULT_LOCALE`, locale metadata (`nativeName`, `htmlLang`, `intlTag`) and `detectLocale({saved, languages})` in `libs/shared/i18n/src/lib/locale.ts` per data-model.md (invalid saved value ignored; `my*` -> `my`, `en*` -> `en`, else `en`)
- [x] T004 [P] Create the English reference catalogue skeleton `libs/shared/i18n/src/lib/messages/en.ts` (`as const`, flat dot-keys, namespaces `nav`, `common`, `errors`, `amortization`, `deal`, `financing`, `wealth`, `proforma`, `sale`, `glossary`, `language`) and derive `MessageKey`
- [x] T005 [P] Create `libs/shared/i18n/src/lib/messages/my.ts` typed `Record<MessageKey, string>` so a missing key fails type-check
- [x] T006 Implement `translate(locale, key, params)` in `libs/shared/i18n/src/lib/translate.ts`: locale string, else English, else key (dev warning); `{param}` interpolation; unknown params left unreplaced
- [x] T007 Implement `I18nProvider`, `useLocale`, `useT` in `libs/shared/i18n/src/lib/i18n-provider.tsx` and `use-t.ts`: reads `localStorage['companion.locale']` in try/catch, falls back to `detectLocale`, sets `document.documentElement.lang`, writes on `setLocale`, never remounts children
- [x] T008 Export the public API from `libs/shared/i18n/src/index.ts` (contracts/i18n-api.md)
- [x] T009 [P] Tests `libs/shared/i18n/src/lib/locale.spec.ts` (table: saved/invalid/`my-MM`/`en-GB`/`fr`/empty) and `translate.spec.ts` (fallback, interpolation, missing key)
- [x] T010 [P] Catalogue parity test `libs/shared/i18n/src/lib/messages/parity.spec.ts`: every key in `my`, identical `{placeholder}` sets, no empty strings (SC-002)
- [x] T011 [P] Provider test `libs/shared/i18n/src/lib/i18n-provider.spec.tsx`: persistence, storage throwing, `html[lang]` sync, children not remounted on switch
- [x] T012 Add Noto Sans Myanmar via `next/font/google` (`subsets: ['myanmar']`, `variable: '--font-myanmar'`, `preload: false`) and wrap the app tree in `I18nProvider` in `apps/amortization-calculator/src/app/layout.tsx`; add pre-hydration inline script in `<head>` that sets `<html lang>` from the saved locale (research D2)
- [x] T013 Update `apps/amortization-calculator/src/app/global.css`: `html[lang='my']` font stack (Myanmar font after Inter/Space Grotesk), larger line-height, `overflow-wrap: anywhere` on constrained text containers (research D3)

**Checkpoint**: lib builds and tests pass; app renders unchanged in English.

---

## Phase 3: User Story 1 - Switch between English and Burmese (P1) MVP

**Goal**: A visible switcher that translates the whole interface instantly without losing state.

**Independent Test**: On any page toggle the switcher; all visible text switches and back; entered inputs unchanged.

### Tests

- [x] T014 [P] [US1] Component test `libs/shared/ui/src/lib/ds/language-switcher.spec.tsx`: radio-group roles, arrow-key selection, `lang` on each option, accessible name `Language / ဘာသာစကား`, live announcement
- [x] T015 [P] [US1] E2E `apps/amortization-calculator-e2e/src/i18n.spec.ts`: switch on every page, `html[lang=my]`, nav labels Burmese, inputs and computed values preserved, switch back; at 375px count interactions from page load to a language change and assert <= 2 (SC-001)

### Implementation

- [x] T016 [US1] Build `LanguageSwitcher` in `libs/shared/ui/src/lib/ds/language-switcher.tsx` (segmented/radio via `@ui-sdk/react`, options `English` / `မြန်မာ`, 44px targets, `data-testid="language-switcher"`, `data-locale`), export from `libs/shared/ui/src/lib/ds/index.ts` and `libs/shared/ui/src/index.ts`
- [x] T017 [US1] Mount `LanguageSwitcher` beside `ThemeSwitcher` in the docked menu and the drawer in `libs/shared/ui/src/lib/app-shell.tsx`; translate shell strings (menu toggle, close, skip link, app name aria labels)
- [x] T018 [US1] Change `NAV_ITEMS` to use `labelKey: MessageKey` in `apps/amortization-calculator/src/app/_nav.tsx` and `libs/shared/ui/src/lib/side-nav.tsx` (translate with `useT`); add `nav.*` keys to `en.ts` and `my.ts`
- [x] T019 [P] [US1] Migrate shared form and chrome strings to `useT()` in `libs/shared/ui/src/lib/number-field.tsx`, `date-field.tsx`, `loan-input-form.tsx`, `scenario-tabs.tsx`, `comparison-grid.tsx`, `cost-breakdown-panel.tsx`, `metric-badge.tsx`, `occupancy-view-switch.tsx`, `ds/toast.tsx` (+ `common.*` keys en/my)
- [x] T020 [P] [US1] Migrate deal chrome strings in `libs/shared/ui/src/lib/deal/` (`deal-strip.tsx`, `deal-sheet.tsx`, `deal-sentence.tsx`, `payment-bar.tsx`, `chip-popover.tsx`, `deal-change-toast.tsx`, `fix-inputs-button.tsx`, `page-profiles.ts`) (+ `deal.*` keys)
- [x] T021 [P] [US1] Migrate rental inputs and rent roll strings in `libs/shared/ui/src/lib/rental-inputs-panel.tsx` and `rent-roll-editor.tsx`
- [x] T022 [P] [US1] Migrate amortization lib strings in `libs/amortization/ui/src/lib/` (`schedule-table.tsx`, charts, summary, input panels) (+ `amortization.*` keys) and the page in `apps/amortization-calculator/src/app/amortization/page.tsx`
- [x] T023 [P] [US1] Migrate deal-analyzer lib strings in `libs/deal-analyzer/ui/src/lib/` (incl. `charts/cash-on-cash-chart.tsx`, `max-offer-card.tsx`, `break-even-card.tsx`, `dscr-card.tsx`, `metric-card.tsx`) and `apps/amortization-calculator/src/app/deal-analyzer/page.tsx`
- [x] T024 [P] [US1] Migrate `apps/amortization-calculator/src/app/financing/page.tsx`, `wealth/page.tsx`, `pro-forma/page.tsx`, `sale/page.tsx`, `page.tsx`, `not-found.tsx` and the libs they use (+ `financing.*`, `wealth.*`, `proforma.*`, `sale.*` keys)
- [x] T024b [P] [US1] Migrate the Sensitivity page (`apps/amortization-calculator/src/app/sensitivity/page.tsx`; `libs/deal-analyzer/ui/src/lib/sensitivity-view.tsx`, `sensitivity-grid.tsx`, `sensitivity-format.ts`, `use-sensitivity-editor.ts`, grid-navigation announcements in `libs/shared/ui`) (+ `sensitivity.*` keys)
- [x] T024c [P] [US1] Migrate the Refinance page (`apps/amortization-calculator/src/app/refinance/page.tsx`; `libs/deal-analyzer/ui/src/lib/refinance-view.tsx`, `refinance-inputs-panel.tsx`, `refinance-result-table.tsx`, `rate-drop-summary.tsx`, `cash-out-summary.tsx`) (+ `refinance.*` keys)
- [x] T025 [P] [US1] Migrate chart labels, axis titles and aria descriptions in `libs/shared/charts/src/lib/` (`line-chart.tsx`, `stacked-bar-chart.tsx`, `segmented-bar.tsx`) via props or `useT` from the consuming UI lib
- [x] T026a [US1] Add stable `code` fields to prose errors in the calculation validators (`libs/shared/calculations/src/lib/validate-rental.ts`, `validate-scenario.ts` and any sibling returning English prose) with no numeric logic changes; update their specs (`validate-rental.spec.ts`, `validate-scenario.spec.ts`) to assert the codes and that existing results are unchanged (Constitution I: a calculation-lib change requires updated tests)
- [x] T026b [US1] Translate errors by code in `libs/shared/ui/src/lib/deal/deal-errors.ts` (`errorLabel` and field labels) and other error renderers in `libs/shared/ui` (+ `errors.*` keys en/my) (research D6)
- [x] T027 [US1] Sync `document.title` with the page title key on locale/route change (new `libs/shared/ui/src/lib/use-document-title.ts` used by `AppShell`) (FR-009, research D8)
- [x] T028 [US1] Fill all remaining `my.ts` translations so the parity test (T010) passes with zero missing keys; record chosen Burmese financial terms in `specs/016-i18n-burmese/glossary-terms.md` for native-speaker review (research D10)

**Checkpoint**: Every page switches fully; T010, T014, T015 green.

---

## Phase 4: User Story 2 - Language choice remembered (P2)

**Goal**: Persistence across reloads/pages and sensible first-visit default.

**Independent Test**: Choose Burmese, reload, navigate: stays Burmese; first visit with Burmese browser starts Burmese.

- [x] T029 [P] [US2] E2E cases in `apps/amortization-calculator-e2e/src/i18n.spec.ts`: persistence across reload and navigation, `locale: 'my-MM'` Playwright context starts Burmese, `locale: 'fr-FR'` starts English, blocked storage still works
- [x] T030 [US2] Verify and fix first-paint behavior: inline script from T012 sets `lang` and font class before hydration; ensure no console hydration warnings (`suppressHydrationWarning` on `<html>` already present) in `apps/amortization-calculator/src/app/layout.tsx`
- [x] T031 [US2] Announce language changes in a polite live region inside `I18nProvider` (`libs/shared/i18n/src/lib/i18n-provider.tsx`), localised via `language.changedTo` keys

**Checkpoint**: US2 scenarios from spec pass.

---

## Phase 5: User Story 3 - Numbers, dates and layout correct in Burmese (P2)

**Goal**: Identical values, consistent Latin digits, no clipping/overflow.

**Independent Test**: Same inputs in both languages give identical numbers; 375px layouts have no overflow.

- [x] T032 [P] [US3] Locale-aware formatter factory `getFormatters(locale)` in `libs/shared/ui/src/lib/formatters.ts` (`en-US` / `my-MM-u-nu-latn`, USD currency) plus `useFormatters()` hook; keep existing exports as English defaults; tests in `formatters.spec.ts` incl. Latin digits and an explicit case where `Intl.NumberFormat.supportedLocalesOf(['my-MM'])` is empty, which must fall back to `en-US` formatting without throwing (research D4)
- [x] T033 [P] [US3] Make `libs/shared/charts/src/lib/format.ts` and `libs/amortization/ui/src/lib/charts/format.ts` locale-aware via the same factory
- [x] T034 [US3] Replace direct uses of `currency`/`percent1`/`percent2`/`formatIsoDate` and `toLocale*` calls in `libs/shared/ui/src/lib/number-field.tsx`, `metric-badge.tsx`, `libs/shared/calculations/src/lib/deal-fields.ts` display helpers, `libs/amortization/ui/src/lib/schedule-table.tsx` and chart components with `useFormatters()`; ensure `number-field.tsx` parsing still accepts only standard digits (FR-012)
- [x] T035 [P] [US3] Parity test `libs/shared/ui/src/lib/locale-parity.spec.tsx`: render representative result components in `en` and `my` and assert the underlying numeric values/digits are identical (SC-003, FR-008)
- [x] T036 [P] [US3] E2E in `apps/amortization-calculator-e2e/src/i18n.spec.ts`: same inputs give same displayed numbers in `en` and `my` on amortization and deal-analyzer; at 375px and desktop width assert `document.documentElement.scrollWidth <= clientWidth` on every page and that key headings/buttons are not clipped (SC-005)
- [x] T037 [US3] Fix any overflow/clipping found in T036 in the affected components (wrap instead of truncate, allow taller buttons/chips in `html[lang='my']`) and `apps/amortization-calculator/src/app/global.css`
- [x] T038 [P] [US3] Add Burmese-mode axe run to `apps/amortization-calculator-e2e/src/a11y.spec.ts` covering every page in `my` (SC-006)

**Checkpoint**: Parity, overflow and a11y checks green in both languages.

---

## Phase 6: User Story 4 - Glossary and explanations translated (P3)

**Goal**: Glossary terms, formulas explanations and tooltips in Burmese.

**Independent Test**: Glossary in Burmese has a Burmese definition for every term; search works in both scripts.

- [x] T039 [US4] Localise the glossary, which lives in `libs/deal-analyzer/ui/src/lib/` (`glossary-entries*.ts` incl. `-exit`, `-financing`, `-loan`, `-rental`, `-returns-rules`, `-sale-tax`, `-wealth`, plus any added by sensitivity/refinance, `glossary-types.ts`, `glossary-view.tsx`, `glossary-entry-card.tsx`): add per-locale term/definition text (Burmese entries in sibling `glossary-entries*.my.ts` files or catalogue keys `glossary.*`; decide in the first commit and note it in research.md), formulas unchanged, English term hint in parentheses where no standard Burmese term exists (data-model GlossaryEntry); keep `apps/amortization-calculator/src/app/glossary/page.tsx` a thin wrapper
- [x] T039b [US4] Test in `libs/deal-analyzer/ui/src/lib/glossary-entries.spec.ts`: every English entry id has a Burmese entry with non-empty term and definition (SC-002)
- [x] T040 [P] [US4] Translate tooltips and "what is this" help text across `libs/shared/ui`, `libs/amortization/ui`, `libs/deal-analyzer/ui` (e.g. `rule-indicator.tsx`, `deal-metrics.tsx`) (+ keys)
- [x] T041 [US4] Make `glossary-filter.ts` match terms and definitions in both the active locale and English; extend `glossary-filter.spec.ts` with Latin and Burmese queries
- [x] T042 [P] [US4] E2E in `apps/amortization-calculator-e2e/src/glossary.spec.ts` (or `i18n.spec.ts`): Burmese glossary shows no English-only definitions

**Checkpoint**: All four stories independently verifiable.

---

## Phase 7: Polish and Cross-Cutting

- [x] T043 [P] Update READMEs: `libs/shared/ui/README.md` (switcher, formatters), `libs/shared/i18n/README.md`, and add translation-contributor notes (how to add keys, run parity test)
- [x] T044 [P] Add `libs/shared/i18n/src/lib/no-hardcoded-strings.spec.ts`: scans JSX text and common label props (`aria-label`, `title`, `placeholder`, `label`) in `libs/*/ui` and the app pages, fails when the count of non-catalogue user-visible strings exceeds an allowlist baseline; the baseline must reach zero (aside from brand name, units and symbols) by feature completion, which is how SC-002/FR-004 coverage is measured
- [x] T045 Verify no calculation lib imports `shared-i18n` (module-boundary lint) and that all `libs/*/calculations` suites are green; the only calc-lib changes are the validator `code` fields from T026a, with no numeric result differences (Constitution I/II)
- [x] T046 Run `pnpm nx run-many -t lint,test` (plus the typecheck target if `pnpm nx show project shared-ui` lists one) and the e2e suite against a production build on a non-3000 port (`BASE_URL`), then execute every scenario in `specs/016-i18n-burmese/quickstart.md`
- [ ] T047 Obtain native-speaker review of `my.ts`, glossary Burmese entries and `glossary-terms.md`; apply corrections and re-run parity tests
- [x] T049 [P] Persistence test in `libs/shared/calculations/src/lib/persistence.spec.ts`: saved scenarios/deals contain no locale-specific text and load identically regardless of active language; document in the README whether any export feature exists (spec Edge Cases)
- [x] T050 [P] Test `libs/shared/i18n/src/lib/locales.spec.ts`: every `SUPPORTED_LOCALES` entry has a catalogue, metadata and formatter tag, so adding a language needs no calculation changes (FR-013)

_Pre-implementation gate (Constitution V): `/speckit-analyze` was run on 2026-11-19; its findings were applied to this file._

---

## Dependencies and Execution Order

- Phase 1 -> Phase 2 -> user stories. Phase 2 blocks everything.
- **US1** (MVP) has no dependency on other stories. **US2** depends on T007/T012 only and can run parallel to US1 after Phase 2. **US3** depends on Phase 2 and benefits from US1 components being migrated (T034 touches the same files as T019-T024: sequence after those). **US4** depends on US1's catalogue conventions (T004, T028).
- Within a story: tests first (should fail), then implementation.
- T028 (complete Burmese catalogue) gates T010 passing, so it finishes US1.

## Parallel Examples

- Phase 2: T003, T004, T005, T009, T010, T011 in parallel (different files).
- US1: T019-T025 are all different files and can be split across workers once T016-T018 land.
- US3: T032, T033, T035, T036, T038 in parallel.

## Implementation Strategy

1. **MVP**: Phases 1-3 (US1). Ship the switcher with all pages translated; English fallback keeps partially translated builds safe.
2. Add US2 (persistence polish) and US3 (formatting/layout) next; both are small after US1.
3. US4 (glossary/tooltips) last.
4. Polish, native review, and quickstart sign-off before merge. Since other sessions switch the main checkout's branch, merge from a worktree.

---

## Implementation notes (2026-11-28)

Done and verified: `nx run-many -t lint,test,typecheck` (31 tasks), the new `i18n.spec.ts` (27 tests)
and the whole existing Playwright suite (296 tests, chromium) against a production build on port 4301.
Only T047 is open: it needs a native Burmese speaker (see `glossary-terms.md`).

Differences from the plan, and why:

- **T026a/b**: the calculation libs were *not* changed. Their English messages and "N/A" reasons are
  mapped to catalogue keys in the UI layer (`useTx()` / `translateText`, `msg.*` keys: exact text plus
  `{param}` patterns). This keeps Constitution I/II intact with no calc-lib risk. T045 holds trivially.
- **T035** lives in `libs/deal-analyzer/ui/src/lib/locale-parity.spec.tsx`, **T038** in `i18n.spec.ts`
  (not `a11y.spec.ts`), **T044** found every user-visible string already in the catalogues.
- **T034**: numbers and currency keep the `en-US` format with Latin digits in both languages (spec
  assumption); only dates (month names) change with the language.
- **T039**: Burmese glossary text is an overlay per entry id (`glossary-my-*.ts`), English stays the
  source; formulas stay English where they are symbols.
- Header on phones narrower than 420px shows a one-button `LanguageToggle` (the two-option control
  caused horizontal scroll at 320px).
- All Burmese numerals were converted to Latin digits after a parity test caught them; a catalogue test
  now prevents them.

