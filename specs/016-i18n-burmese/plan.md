# Implementation Plan: English & Burmese Language Support

**Branch**: `016-i18n-burmese` (worktree `.claude/worktrees/016-i18n-burmese`) | **Date**: 2026-11-19 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/016-i18n-burmese/spec.md`

## Summary

Add English/Burmese UI localisation with a header language switcher. A new framework-light lib
`libs/shared/i18n` owns the locale type, typed message catalogues (`en` = reference, `my`), a
`t()` lookup with English fallback, locale detection, and a React `I18nProvider` + `useT()` hook.
The locale is a per-device preference (no URL prefix, no server), stored in `localStorage` and
applied to `<html lang>` before hydration. Components in `shared-ui`, `amortization-ui`,
`deal-analyzer-ui` and the app pages swap hard-coded strings for catalogue keys, and the display
formatters become locale-aware. Calculation libs are untouched (Constitution I).

## Technical Context

**Language/Version**: TypeScript ~6.0, React 19

**Primary Dependencies**: Next.js ~16.1 (App Router), Tailwind, `@ui-sdk/react` (existing); no new runtime i18n dependency; one Burmese-capable font via `next/font/google` (Noto Sans Myanmar)

**Storage**: Browser `localStorage` (key `companion.locale`), wrapped in try/catch; nothing server-side

**Testing**: Vitest (catalogue parity, `t()`/detect/format units, provider + switcher component tests), Playwright + axe (switch, persistence, overflow at phone width, a11y in `my`)

**Target Platform**: Modern evergreen browsers, desktop and phone widths

**Project Type**: Nx monorepo, single Next.js app + shared libs

**Performance Goals**: Language switch visible in one render with no reload; Burmese font loaded only when needed and no layout shift on English

**Constraints**: Calculations identical across languages; no URL-prefixed routing; no flash of wrong language on load beyond a single paint; full English fallback

**Scale/Scope**: ~11.6k lines of TSX across 7 feature pages; estimate 600-900 UI strings plus glossary content

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design._

| Principle | Status | Notes |
| --- | --- | --- |
| I. Calculation correctness | PASS | No calc code changes. Parity test runs same inputs and asserts identical results across locales; formatting is display-only. |
| II. Thin apps, fat libs | PASS | Catalogues, detection, provider, switcher live in `libs/shared/i18n` / `shared-ui`; app only wires provider in `layout.tsx`. Public API only. |
| III. Client-side, no server storage | PASS | Preference in `localStorage` only; no accounts or backend. The preference is not scenario data (which stays in `sessionStorage`); the existing theme and nav preferences persist the same way. |
| IV. Accessible components | PASS | Switcher built on `@ui-sdk/react` segmented/select behavior like `ThemeSwitcher`; labelled in both languages, `aria-live` announcement. |
| V. Spec-driven | PASS | Spec, plan, then tasks/analyze before code. |
| Stack constraints | PASS (1 justified choice) | New lib created via `@nx/js:lib` generator. Own lightweight i18n instead of `next-intl` (see research D1); not a stack deviation. |

**Post-design re-check**: PASS. Design adds no server, no calc changes and one Nx lib.

## Project Structure

### Documentation (this feature)

```text
specs/016-i18n-burmese/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── i18n-api.md
├── checklists/requirements.md
└── tasks.md            # created by /speckit-tasks
```

### Source Code (repository root)

```text
libs/shared/i18n/                      # NEW (generated via @nx/js:lib, tag matches shared libs)
├── src/index.ts                       # public API
└── src/lib/
    ├── locale.ts                      # Locale type, SUPPORTED_LOCALES, detectLocale()
    ├── messages/en.ts                 # reference catalogue (typed keys)
    ├── messages/my.ts                 # Burmese catalogue (Record<MessageKey,string>)
    ├── translate.ts                   # t(locale, key, params) with English fallback
    ├── i18n-provider.tsx              # context, persistence, <html lang> sync
    ├── use-t.ts                       # useT(), useLocale()
    └── *.spec.ts(x)                   # parity, fallback, detect, provider

libs/deal-analyzer/ui/src/lib/glossary-*.ts(x)   # CHANGED: Burmese glossary entries, bilingual search
libs/shared/calculations/src/lib/validate-*.ts   # CHANGED: add stable error `code` only (no numeric change)
libs/shared/ui/src/lib/
├── ds/language-switcher.tsx           # NEW, mounted next to ThemeSwitcher in app-shell
├── formatters.ts                      # CHANGED: locale-aware factory (currency/percent/date)
└── (components)                       # CHANGED: strings -> useT()
libs/amortization/ui, libs/deal-analyzer/ui, libs/shared/charts   # CHANGED: strings/format
apps/amortization-calculator/src/app/
├── layout.tsx                         # CHANGED: I18nProvider, Myanmar font, pre-hydration lang script
├── _nav.tsx                           # CHANGED: labelKey instead of label
└── */page.tsx                         # CHANGED: titles via generateMetadata / client title sync
apps/amortization-calculator-e2e/src/i18n.spec.ts   # NEW
```

**Structure Decision**: One new shared lib (`shared-i18n`) holding all locale logic and
catalogues; UI libs depend on it, calculation libs do not. Catalogues are split per feature
namespace inside `messages/` as the string count grows to keep files reviewable.

## Complexity Tracking

No constitution violations. Not applicable.
