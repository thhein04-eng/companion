import type { SaleResult } from 'deal-analyzer-calculations';
import { useT } from 'shared-i18n';
import { currency, Kpi, percent1 } from 'shared-ui';

/**
 * The minimum sale price for $0 profit and the cushion against it (spec 013 US2,
 * contracts § BreakEvenCard). Wording avoids "above"/"below" (spec 010 setup-mode copy rule).
 */
export function BreakEvenCard({ result }: { result: SaleResult }) {
  const t = useT();
  const be = result.breakEven;
  const cushion = be.cushion;
  return (
    <div
      data-testid="sale-break-even"
      className="grid grid-cols-1 gap-3.5 sm:grid-cols-3"
    >
      <Kpi
        data-testid="sale-break-even-price"
        label={t('da.breakEvenPrice')}
        value={be.anyPrice ? '$0' : currency.format(be.salePrice)}
        hint={be.anyPrice ? t('da.breakEvenAny') : t('da.breakEvenLowest')}
      />
      <Kpi
        data-testid="sale-cushion"
        label={t('da.cushion')}
        value={
          cushion < 0
            ? `−${currency.format(-cushion)}`
            : currency.format(cushion)
        }
        hint={
          cushion < 0
            ? t('da.shortOf', { amount: currency.format(-cushion) })
            : t('da.overBreakEven', { amount: currency.format(cushion) })
        }
        tone={cushion < 0 ? 'bad' : 'good'}
      />
      <Kpi
        data-testid="sale-break-even-pct"
        label={t('da.breakEvenPct')}
        value={`${percent1.format(be.pctOfPurchase)}`}
        hint={t('da.ofPurchase')}
      />
    </div>
  );
}
