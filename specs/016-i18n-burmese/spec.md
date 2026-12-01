# Feature Specification: English & Burmese Language Support

**Feature Branch**: `worktree-016-i18n-burmese`

**Created**: 2026-11-19

**Status**: Draft

**Input**: User description: "Support both English and Burmese languages. Have a language switcher. Use worktree."

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Switch the app between English and Burmese (Priority: P1)

A Burmese-speaking investor opens the app and switches the interface to Burmese using a language switcher that is visible on every page. All labels, headings, buttons, helper text, validation messages and navigation change language immediately without losing any numbers they have entered.

**Why this priority**: This is the core ask; without a working switcher and translated interface nothing else delivers value.

**Independent Test**: Open any page, activate the switcher, and confirm visible interface text changes to Burmese and back to English with all entered values intact.

**Acceptance Scenarios**:

1. **Given** the app in English, **When** the user selects Burmese in the switcher, **Then** all interface text on the current page appears in Burmese without a full reload or loss of entered inputs.
2. **Given** the app in Burmese, **When** the user selects English, **Then** all interface text returns to English.
3. **Given** the user is using the switcher with keyboard or a screen reader, **When** they change language, **Then** the control is operable, labelled in both languages, and the change is announced.

---

### User Story 2 - Language choice is remembered (Priority: P2)

A returning user finds the app in the language they last chose. On a first visit, the app starts in the language matching the browser's preferred language when it is Burmese or English, otherwise English.

**Why this priority**: Avoids re-switching on every visit and every page; secondary to the switcher itself.

**Independent Test**: Choose Burmese, reload and navigate between pages; language stays Burmese.

**Acceptance Scenarios**:

1. **Given** the user chose Burmese, **When** they reload or navigate to another page, **Then** the app remains in Burmese.
2. **Given** a first-time visitor whose browser prefers Burmese, **When** they open the app, **Then** it displays in Burmese.
3. **Given** stored preference is unavailable (private mode), **When** the app loads, **Then** it still works in the default language.

---

### User Story 3 - Numbers, currency and results read correctly in Burmese (Priority: P2)

In Burmese mode, calculated results, charts, tables, dates and exports remain correct and readable, with text rendering properly in Burmese script (no clipped, overlapping or broken glyphs, no layout overflow).

**Why this priority**: Constitution makes calculation correctness non-negotiable; translation must never alter values.

**Independent Test**: Run the same inputs in both languages and confirm identical underlying numeric results; check layouts at desktop and phone widths for text overflow.

**Acceptance Scenarios**:

1. **Given** identical inputs, **When** viewed in English and Burmese, **Then** every computed value is numerically identical.
2. **Given** Burmese mode, **When** the user views any page at phone width, **Then** no text is clipped or overflows its container.
3. **Given** Burmese mode, **When** the user types numbers, **Then** standard digits are accepted and results are displayed consistently in one digit style.

---

### User Story 4 - Glossary and explanatory content translated (Priority: P3)

Financial terms, formula explanations and tooltips are available in Burmese, with the English term shown alongside where there is no established Burmese equivalent.

**Why this priority**: Improves comprehension for domain concepts but the interface is usable without it.

**Independent Test**: Open the glossary in Burmese and confirm every term has a Burmese definition.

**Acceptance Scenarios**:

1. **Given** Burmese mode, **When** the user opens a glossary term or tooltip, **Then** its explanation is in Burmese.

---

### Edge Cases

- A string lacks a Burmese translation: the English text is shown instead of a blank or a raw key, never breaking the page.
- Burmese text is much longer or taller than English: layouts wrap rather than truncate.
- Burmese text contains no spaces between words: wrapping and text fields still behave sensibly.
- Saved deals or exported data created in one language open correctly in the other.
- Page title and the document language attribute reflect the selected language.
- Switching language mid-edit does not discard unsaved inputs or validation state.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: System MUST offer exactly two interface languages: English and Burmese.
- **FR-002**: System MUST provide a language switcher reachable from every page, with each language named in its own script.
- **FR-003**: System MUST apply a language change to all visible interface text on the current page immediately, preserving all user inputs and state.
- **FR-004**: System MUST translate navigation, page content, form labels, units, buttons, validation and error messages, table and chart labels, tooltips, and the glossary.
- **FR-005**: System MUST persist the user's language choice on their device and restore it on later visits, with no server-side storage.
- **FR-006**: System MUST choose the initial language from the browser's preferred language (Burmese or English), defaulting to English.
- **FR-007**: System MUST fall back to English text for any missing Burmese string.
- **FR-008**: System MUST keep all calculation results identical regardless of language.
- **FR-009**: System MUST set the document language and the in-browser page title according to the selected language (search-engine metadata stays in English).
- **FR-010**: System MUST render Burmese script correctly on supported browsers, using a font that supports it, without clipping or overflow.
- **FR-011**: System MUST keep the language switcher keyboard operable and screen-reader labelled, meeting the project's accessibility standard.
- **FR-012**: System MUST apply a consistent number, currency and date presentation per language, and accept standard digits as input.
- **FR-013**: System MUST make adding a future language possible without changing calculation logic.

### Key Entities

- **Language preference**: The user's selected language (English or Burmese) and where it came from (explicit choice or browser default).
- **Translation catalogue**: The set of interface strings per language, keyed by a stable identifier, with English as the complete reference.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: A user can switch languages in two interactions or fewer from any page.
- **SC-002**: 100% of user-visible interface strings have a Burmese translation at release.
- **SC-003**: For a representative set of inputs, 100% of computed values match exactly between English and Burmese modes.
- **SC-004**: The chosen language persists across reloads and page navigation in 100% of tested cases.
- **SC-005**: No page shows clipped or overflowing text in Burmese at phone and desktop widths.
- **SC-006**: The switcher passes the project's automated accessibility checks on every page in both languages.

## Assumptions

- Only English and Burmese are in scope; right-to-left languages are out of scope.
- English remains the default and the reference language.
- Burmese translations are produced as part of this feature and may need review by a native speaker before release.
- Numeric input and display use standard (Western Arabic) digits in both languages; Burmese numerals are out of scope.
- Currency stays in the user's entered/configured currency; only formatting conventions and labels are localised.
- No account system: preference is stored on-device only, per the client-side constitution principle.
- URLs are not language-prefixed; language is a per-device preference.
- User-entered free text (deal names, notes) is never translated.
