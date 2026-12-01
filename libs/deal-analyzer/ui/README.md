# deal-analyzer-ui

The Rental Deal Analyzer page (`/deal-analyzer`) and its own components.

**Tags:** `scope:deal-analyzer`, `type:ui`

**May depend on:** `scope:shared` or `scope:deal-analyzer` libraries of type `ui`, `data-access`, or `calc`. **Never** `amortization-*`. The rules are enforced by `@nx/enforce-module-boundaries`; see [module-boundaries.md](../../../specs/003-feature-pages-navigation/contracts/module-boundaries.md).

## Public API (`src/index.ts`)

- `DealAnalyzerView`
- `IncomeExpenseCard`, `RuleIndicator`, `DealMetrics`
- `DEAL_COMPARISON_COLUMNS` (loan columns plus deal columns)
- `RentalInputsPanel` and `useRentalEditor()` moved to `shared-ui` / `shared-data-access` in spec 010
  so the Deal Strip's sheet can host them on every page.
- DSCR & financing matrix (spec 006):
  - `DscrCard`, `FinancingMatrix`, `FinancingTermsEditor`
  - `StatusPill`, `SegmentedOptions`, `formatDscr`
  - `useFinancingEditor()`: minimum DSCR, structure selection, term edits and reset
  - `FinancingView` (the `/financing` page)
- Wealth projection (spec 008):
  - `WealthView` (the `/wealth` page)
  - `WealthAssumptionsPanel`, `WealthSummary`, `NetWorthChart`, `WealthTable`
  - `useWealthEditor()`: wealth assumptions, shared growth rates and typical rates
  - `RentalInputsPanel` gains `hideGrowth`

Import only from the package name (`'deal-analyzer-ui'`), never from a deep path.

- Hold & exit pro forma (spec 009):
  - `ProFormaView`, `ExitAssumptionsPanel`, `ExitSummary`, `HoldComparisonTable`, `ProFormaTable`
  - `useExitEditor()`: hold, selling costs, shared growth and shared tax inputs
- Sale profit & exit (spec 013):
  - `SaleView`, `SaleAssumptionsPanel`, `SaleSummary`, `BreakEvenCard`, `SaleTaxPanel`
  - `useSaleEditor()`: routes each input to the shared rental field (with a rental) or to
    `scenario.sale` (via `editSale`)
  - `saleHeading`, `signedMoney`, `TAX_DISCLAIMER`
- Refinance & BRRRR modeling (spec 014):
  - `RefinanceView`, `RefinanceInputsPanel`, `CashOutSummary`, `RateDropSummary`
  - `useRefinanceEditor()`: refinance inputs write `scenario.refinance` (via `editRefinance`); rehab
    and purchase closing costs write the shared rental fields (via `editDeal`)
  - `cashOutRows`, `rateDropRows`, `breakevenText`, `breakevenHeadline`, `yearsMonthsLabel`,
    `signedPercent`, `piChangeNote`
- `MetricCard` (spec 011): one anatomy for Cap rate and the rules of thumb. `SegmentedOptions` is
  now an alias of shared-ui's `SegmentedControl`.
- `SensitivityView` (spec 017, `/sensitivity`): the grid (`SensitivityGrid`: an ARIA grid with
  tint plus text cues, read cell by cell with the arrow keys), its measure, column-variable and step
  controls, and `MaxOfferCard` (the target and the Max Allowable Offer with "Use this price").
  `useSensitivityEditor` saves the target on the scenario without an undo entry.
- Spec 016: every view and card reads its text through `useT()`. The glossary keeps the English
  entries as the source and adds a Burmese overlay per entry id (`glossary-my-*.ts`, merged by
  `glossary-localize.ts`); a test fails if an entry has no Burmese text. Searching finds the
  Burmese name and still the English name and aliases.
- Every view renders the spec 010 `DealStrip` from `shared-ui` instead of inline Loan,
  Real-estate costs and Rental sections.

## Running unit tests

Run `npm exec nx -- test deal-analyzer-ui`.
