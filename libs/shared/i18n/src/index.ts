export {
  DEFAULT_LOCALE,
  LOCALE_META,
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALES,
  detectLocale,
  isLocale,
  type Locale,
  type LocaleMeta,
} from './lib/locale';
export {
  englishT,
  translate,
  type MessageKey,
  type MessageParams,
} from './lib/translate';
export { translateText } from './lib/translate-text';
export { interpolateNodes, tPlural } from './lib/rich';
export {
  I18nProvider,
  useLocale,
  useT,
  useTx,
  type TFunction,
  type TextTranslator,
} from './lib/i18n-provider';
