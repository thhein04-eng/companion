import type { WealthProjection, WealthYear } from 'deal-analyzer-calculations';
import { useT, useTx } from 'shared-i18n';
import { Ripple, currency } from 'shared-ui';

function Tile({
  label,
  value,
  caption,
  negative = false,
  testId,
}: {
  label: string;
  value: string;
  caption?: string;
  negative?: boolean;
  testId: string;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-line bg-surface px-3.5 py-3">
      <span className="text-sm font-medium text-fg">{label}</span>
      <span
        data-testid={testId}
        className={`num font-display text-[20px] font-semibold ${negative ? 'text-bad' : ''}`}
      >
        <Ripple value={value}>{value}</Ripple>
      </span>
      {caption ? <span className="text-xs text-muted">{caption}</span> : null}
    </div>
  );
}

/** Horizon-year summary (spec 008 FR-011). */
export function WealthSummary({
  projection,
}: {
  projection: WealthProjection & { years: WealthYear[] };
}) {
  const t = useT();
  const tx = useTx();
  const last = projection.years[projection.years.length - 1];
  const { multiple, taxNaReason } = projection;
  return (
    <div data-testid="wealth-summary" className="flex flex-col gap-3">
      <h3 className="eyebrow m-0">{t('wealth.inYear', { year: last.year })}</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Tile
          label={t('wealth.netWorth')}
          testId="wealth-net-worth"
          value={currency.format(last.netWorth)}
          caption={t('wealth.netWorthCaption')}
          negative={last.netWorth < 0}
        />
        <Tile
          label={t('wealth.equity')}
          testId="wealth-equity"
          value={currency.format(last.equity)}
          negative={last.equity < 0}
        />
        <Tile
          label={t('wealth.cumCashFlow')}
          testId="wealth-cum-cash-flow"
          value={currency.format(last.cumulativeCashFlow)}
          negative={last.cumulativeCashFlow < 0}
        />
        <Tile
          label={t('wealth.cumTax')}
          testId="wealth-cum-tax"
          value={
            taxNaReason || last.cumulativeTaxEffect == null
              ? '—'
              : currency.format(last.cumulativeTaxEffect)
          }
          caption={taxNaReason ? tx(taxNaReason) : t('wealth.taxSaved')}
          negative={(last.cumulativeTaxEffect ?? 0) < 0}
        />
        <Tile
          label={t('wealth.multiple')}
          testId="wealth-multiple"
          value={
            multiple.value != null
              ? `${multiple.value.toFixed(1)}×`
              : t('da.na')
          }
          caption={
            (multiple.naReason ? tx(multiple.naReason) : null) ??
            t('wealth.multipleCaption', {
              amount: currency.format(projection.totalCashInvested),
            })
          }
        />
      </div>
    </div>
  );
}
