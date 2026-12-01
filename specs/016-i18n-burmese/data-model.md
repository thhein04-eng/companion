# Data Model: English & Burmese Language Support

## Locale

- `Locale = 'en' | 'my'` (extensible union; adding a language = new catalogue + union member, FR-013).
- `DEFAULT_LOCALE = 'en'`.
- Metadata per locale: `code`, `nativeName` (`English`, `မြန်မာ`), `htmlLang` (`en`, `my`), `intlTag` (`en-US`, `my-MM-u-nu-latn`).

## LocalePreference (persisted)

| Field | Type | Notes |
| --- | --- | --- |
| `locale` | `Locale` | Stored as the bare string under `localStorage['companion.locale']` |
| source | `'saved' \| 'browser' \| 'default'` | In-memory only; indicates how the active locale was chosen |

**Validation**: any stored value not in `SUPPORTED_LOCALES` is ignored (falls through to browser detection, then `en`). Storage read/write errors are swallowed.

**State transitions**: `default/browser -> saved` on explicit switch; `saved -> saved` on re-switch. No deletion path.

## MessageCatalogue

- `Messages = Record<MessageKey, string>` where `MessageKey = keyof typeof en`.
- Values may contain `{name}` placeholders; the set of placeholders per key MUST be identical in every locale.
- `en` is complete and authoritative; `my` must be complete at release (SC-002); runtime lookup falls back to `en` for a missing key (FR-007) and to the key itself if absent in both (dev warning).

## GlossaryEntry (content)

| Field | Notes |
| --- | --- |
| `id` | stable slug |
| `term` / `definition` | catalogue keys per locale |
| `formula` | language-neutral, unchanged |
| `englishTermHint` | shown in Burmese when no standard equivalent |

## Formatters (derived)

`Formatters = { currency, percent1, percent2, dateMedium, formatIsoDate, orDash }` produced by `getFormatters(locale)`. Display only; inputs and calculations never see a locale.
