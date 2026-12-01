import type {
  SensitivityMeasure,
  SensitivityTarget,
} from 'deal-analyzer-calculations';
import { englishT, type MessageKey, type TFunction } from 'shared-i18n';

/** `$300` or `$425.50`: whole dollars unless there are cents. */
const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** `$240,092`: whole dollars, for prices and grid cells. */
export const dollars0 = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/** The app's minus sign (U+2212) for visible figures. */
export const minus = (text: string) => text.replace('-', '−');

/** "8% Cash-on-Cash" or "$300/mo cash flow" (the target in words, for legends and labels). */
export function targetText(
  target: SensitivityTarget,
  t: TFunction = englishT,
): string {
  return target.measure === 'cashOnCash'
    ? t('sens.targetCoc', { value: target.value })
    : t('sens.targetCashFlow', { value: minus(money.format(target.value)) });
}

/** The measure's name as the page shows it. */
export const MEASURE_NAME_KEYS: Record<SensitivityMeasure, MessageKey> = {
  cashFlow: 'sens.measureCashFlow',
  cashOnCash: 'sens.measureCoc',
};
