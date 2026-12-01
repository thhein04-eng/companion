# shared-i18n

English and Burmese interface text for the app (spec 016). A leaf library: calculation libs never
import it (enforced by the `type:util` module-boundary rule).

## API

- `I18nProvider` - holds the active `Locale`; saves the choice to `localStorage['companion.locale']`; keeps `<html lang>` in sync.
- `useT()` - `t(key, params?)`; `{name}` placeholders; falls back to English, then to the key.
- `useLocale()` - `{ locale, setLocale }`.
- `detectLocale({ saved, languages })` - saved choice, else the browser's first supported language, else English.
- `LOCALE_META` - native name, `<html lang>` value and `Intl` tag per locale.

## Adding strings

1. Add the key to the English catalogue in `src/lib/messages/en/<area>.ts` (flat dot-keys, `as const`).
2. Add the Burmese text under the same key in `src/lib/messages/my/<area>.ts`. The `Record<keyof typeof en, string>` type makes a missing key a compile error, and `messages/parity.spec.ts` checks keys and `{placeholders}`.
3. In components: `const t = useT(); t('area.key')`.

## Adding a language

Add it to `SUPPORTED_LOCALES` and `LOCALE_META` in `src/lib/locale.ts`, add a catalogue next to `my/`, and register it in `translate.ts`. No calculation code changes.

## Tests

`nx test shared-i18n`
