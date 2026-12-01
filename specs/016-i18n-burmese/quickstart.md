# Quickstart: validating English & Burmese support

Prerequisites: `pnpm install`; work from the worktree `.claude/worktrees/016-i18n-burmese`.

## 1. Unit and component checks

```bash
pnpm nx test shared-i18n
pnpm nx run-many -t test -p shared-ui,amortization-ui,deal-analyzer-ui,shared-charts
pnpm nx run-many -t lint,typecheck
```

Expected: catalogue parity, fallback, detection and formatter tests pass; calculation-lib tests unchanged and green.

## 2. Manual walkthrough

```bash
pnpm nx build amortization-calculator
pnpm nx start amortization-calculator -- -p 4301
```

1. Open `http://localhost:4301/amortization`; enter a loan; note the payment.
2. Use the language switcher -> Burmese. Expect: all text Burmese, `<html lang="my">`, inputs and payment unchanged (SC-001, FR-003, FR-008).
3. Reload and visit each page in the menu. Expect Burmese persists (SC-004).
4. Resize to 375px. Expect no clipped or overflowing text (SC-005).
5. Open Glossary in Burmese; search a term in both scripts (US4).
6. Clear storage with browser language set to Burmese; first load starts in Burmese (US2).
7. Block storage (private window); app works in the default language.

## 3. End-to-end

Per the e2e port note, do not reuse :3000; run against the production build above:

```bash
BASE_URL=http://localhost:4301 pnpm nx e2e amortization-calculator-e2e -- i18n.spec.ts
```

Expected: switch/persistence, value parity, overflow and axe checks pass in `en` and `my`.

## 4. Sign-off

- Native-speaker review of Burmese catalogue recorded in PR.
- All scenarios above executed once (Constitution quality gate).

See [contracts/i18n-api.md](./contracts/i18n-api.md) and [data-model.md](./data-model.md).
