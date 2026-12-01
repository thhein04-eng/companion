import type { ExitResult, ExitReturns } from 'deal-analyzer-calculations';
import { useT, useTx, type TextTranslator, type TFunction } from 'shared-i18n';
import { currency, Eyebrow, Kpi, percent2 } from 'shared-ui';

const money = (n: number) => currency.format(n);
const negated = (n: number) => (n === 0 ? money(0) : `−${money(n)}`);

function irrText(
  r: ExitReturns | null,
  t: TFunction,
  tx: TextTranslator,
): { value: string; caption?: string } {
  if (!r) return { value: '—' };
  return r.irr.value == null
    ? {
        value: t('da.na'),
        caption: r.irr.naReason ? tx(r.irr.naReason) : undefined,
      }
    : { value: percent2.format(r.irr.value) };
}
function multipleText(r: ExitReturns | null, na: string): string {
  if (!r) return '—';
  return r.equityMultiple.value == null
    ? na
    : `${r.equityMultiple.value.toFixed(2)}×`;
}

function Returns({
  returns,
  suffix,
  caption,
}: {
  returns: ExitReturns | null;
  suffix: '' | '-after-tax';
  caption?: string;
}) {
  const t = useT();
  const tx = useTx();
  const irr = irrText(returns, t, tx);
  const negativeProfit = returns != null && returns.totalNetProfit < 0;
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
      <Kpi
        data-testid={`exit-irr${suffix}`}
        label={t('pf.irr')}
        value={irr.value}
        hint={irr.caption ?? caption}
        tone={
          returns?.irr.value != null && returns.irr.value < 0
            ? 'bad'
            : 'neutral'
        }
      />
      <Kpi
        data-testid={`exit-profit${suffix}`}
        label={t('pf.totalNetProfit')}
        value={returns ? money(returns.totalNetProfit) : '—'}
        tone={negativeProfit ? 'bad' : 'neutral'}
      />
      <Kpi
        data-testid={`exit-multiple${suffix}`}
        label={t('pf.equityMultiple')}
        value={multipleText(returns, t('da.na'))}
      />
    </div>
  );
}

/** The sale and its returns at the chosen hold (spec 009 contracts § ExitSummary). */
export function ExitSummary({ result }: { result: ExitResult }) {
  const t = useT();
  const tx = useTx();
  return (
    <div
      data-testid="exit-summary"
      className="flex flex-col gap-[var(--space-section)]"
    >
      <h3 className="m-0 font-display text-h3 font-semibold text-fg">
        {t('pf.saleAtEnd', { n: result.holdYears })}
      </h3>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <Kpi
          data-testid="exit-sale-price"
          label={t('pf.salePrice')}
          value={money(result.salePrice)}
        />
        <Kpi
          data-testid="exit-selling-costs"
          label={t('pf.sellingCosts')}
          value={negated(result.sellingCosts)}
        />
        <Kpi
          data-testid="exit-loan-payoff"
          label={t('pf.loanPayoff')}
          value={negated(result.loanPayoff)}
        />
        <Kpi
          data-testid="exit-net-proceeds"
          label={t('pf.netSaleProceeds')}
          value={money(result.netSaleProceeds)}
          tone={result.netSaleProceeds < 0 ? 'bad' : 'neutral'}
        />
      </div>
      {result.forcedAppreciation > 0 ? (
        <p data-testid="exit-forced-note" className="m-0 text-small text-muted">
          {t('pf.forcedNote', { amount: money(result.forcedAppreciation) })}
        </p>
      ) : null}
      <Eyebrow>{t('pf.preTax')}</Eyebrow>
      <Returns returns={result.preTax} suffix="" />
      <Eyebrow>{t('pf.afterTaxReturns')}</Eyebrow>
      <Returns
        returns={result.afterTax}
        suffix="-after-tax"
        caption={
          (result.taxNaReason ? tx(result.taxNaReason) : null) ??
          t('pf.afterTaxCaption')
        }
      />
    </div>
  );
}
