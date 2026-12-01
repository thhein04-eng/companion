'use client';

import { useT } from 'shared-i18n';
import type { ResolvedSaleAssumptions } from 'deal-analyzer-calculations';
import type {
  FieldError,
  RentalAssumptions,
  SaleTaxAssumptions,
} from 'shared-calculations';
import { NumberField } from 'shared-ui';
import { SegmentedOptions } from './segmented-options';
import type { GrowthPatch } from './use-wealth-editor';

export const TAX_DISCLAIMER =
  'Illustrative planning estimate — not tax advice.';

export interface SaleAssumptionsPanelProps {
  assumptions: ResolvedSaleAssumptions;
  /** Present for a rental scenario (growth inputs, shared fields). */
  rental: RentalAssumptions | null;
  /** `sale.*` plus the relevant `rental.*` errors, keyed by field. */
  errors: FieldError[];
  onExitMonthChange: (months: number) => void;
  onExitUnitChange: (unit: 'years' | 'months') => void;
  onAppreciationChange: (pct: number) => void;
  onSellingCostsChange: (pct: number) => void;
  onGrowthChange: (patch: GrowthPatch) => void;
  onTaxChange: (patch: Partial<SaleTaxAssumptions>) => void;
  onLandShareChange: (pct: number) => void;
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4 first:border-t-0 first:pt-0">
      <h3 className="eyebrow m-0">{title}</h3>
      {children}
    </div>
  );
}

const gridClass = 'grid grid-cols-1 gap-[var(--space-grid)] sm:grid-cols-2';

/** Years shown with at most 2 decimals (90 months → 7.5). */
const toYears = (months: number) => Math.round((months / 12) * 100) / 100;

/**
 * Exit timing, sale, growth and tax inputs (spec 013 contracts § SaleAssumptionsPanel). No field
 * passes `min`/`max`: the SDK clamps on commit, which would hide the inline range errors.
 */
export function SaleAssumptionsPanel({
  assumptions: a,
  rental,
  errors,
  onExitMonthChange,
  onExitUnitChange,
  onAppreciationChange,
  onSellingCostsChange,
  onGrowthChange,
  onTaxChange,
  onLandShareChange,
}: SaleAssumptionsPanelProps) {
  const t = useT();
  const UNITS = [
    { value: 'years', label: t('common.years') },
    { value: 'months', label: t('common.months') },
  ];
  const TAX_OPTIONS = [
    { value: 'off', label: t('sale.off') },
    { value: 'on', label: t('sale.on') },
  ];
  const errorFor = (field: string) =>
    errors.find((e) => e.field === field)?.message;
  const years = a.exitUnit === 'years';
  const shared = rental ? t('sale.sharedHold') : '';
  const growth = (field: keyof GrowthPatch) => (value: number | null) =>
    onGrowthChange({ [field]: value ?? 0 });

  return (
    <div
      data-testid="sale-assumptions"
      className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-[18px]"
    >
      <Group title={t('sale.exitTiming')}>
        <div className="flex flex-wrap items-end gap-[var(--space-grid)]">
          <SegmentedOptions
            label={t('sale.exitUnit')}
            data-testid="sale-exit-unit"
            value={a.exitUnit}
            options={UNITS}
            onValueChange={(v) => onExitUnitChange(v as 'years' | 'months')}
          />
          <div className="w-44" data-testid="sale-exit">
            <NumberField
              label={t('sale.sellAfter')}
              suffix={years ? t('sale.unitYears') : t('sale.unitMonths')}
              step={1}
              value={years ? toYears(a.exitMonth) : a.exitMonth}
              onValueChange={(v) => {
                if (v == null) return;
                onExitMonthChange(years ? Math.round(v * 12) : v);
              }}
              error={errorFor('sale.exitMonth')}
            />
          </div>
        </div>
        {a.clampedFrom != null ? (
          <p
            data-testid="sale-exit-clamped"
            className="m-0 text-small text-muted"
          >
            {t('sale.clamped', { month: a.exitMonth })}
          </p>
        ) : null}
      </Group>

      <Group title={t('sale.groupSale')}>
        <div data-input-grid="" className={gridClass}>
          <NumberField
            label={t('sale.appreciation')}
            suffix="%"
            step={0.1}
            value={a.appreciationPct}
            onValueChange={(v) => onAppreciationChange(v ?? 0)}
            description={t('sale.perYear', { shared })}
            error={errorFor(
              rental ? 'rental.appreciationPct' : 'sale.appreciationPct',
            )}
          />
          <NumberField
            label={t('sale.sellingCosts')}
            suffix="%"
            step={0.5}
            value={a.sellingCostsPct}
            onValueChange={(v) => {
              if (v != null) onSellingCostsChange(v);
            }}
            description={t('sale.sellingHint', { shared })}
            error={errorFor(
              rental ? 'rental.exit.sellingCostsPct' : 'sale.sellingCostsPct',
            )}
          />
        </div>
      </Group>

      {rental ? (
        <Group title={t('sale.growth')}>
          <div data-input-grid="" className={gridClass}>
            <NumberField
              label={t('wealth.rentGrowth')}
              suffix="%"
              step={0.1}
              description={t('wealth.perYear')}
              value={rental.rentGrowthPct ?? 0}
              onValueChange={growth('rentGrowthPct')}
              error={errorFor('rental.rentGrowthPct')}
            />
            <NumberField
              label={t('wealth.expenseGrowth')}
              suffix="%"
              step={0.1}
              description={t('wealth.perYear')}
              value={rental.expenseGrowthPct ?? 0}
              onValueChange={growth('expenseGrowthPct')}
              error={errorFor('rental.expenseGrowthPct')}
            />
          </div>
        </Group>
      ) : null}

      {/* US3 (T029): the tax-estimate toggle and its inputs. */}
      <Group title={t('sale.tax')}>
        <SegmentedOptions
          label={t('sale.estimateTaxes')}
          data-testid="sale-tax-toggle"
          value={a.tax.enabled ? 'on' : 'off'}
          options={TAX_OPTIONS}
          onValueChange={(v) => onTaxChange({ enabled: v === 'on' })}
        />
        {a.tax.enabled ? (
          <>
            <p className="m-0 text-small text-muted">{t('sale.disclaimer')}</p>
            <div data-input-grid="" className={gridClass}>
              <NumberField
                label={t('sale.capGains')}
                suffix="%"
                step={1}
                value={a.tax.capitalGainsRatePct}
                onValueChange={(v) => {
                  if (v != null) onTaxChange({ capitalGainsRatePct: v });
                }}
                error={errorFor('sale.tax.capitalGainsRatePct')}
              />
              {rental ? (
                <>
                  <NumberField
                    label={t('sale.recapture')}
                    suffix="%"
                    step={1}
                    value={a.tax.recaptureRatePct}
                    onValueChange={(v) => {
                      if (v != null) onTaxChange({ recaptureRatePct: v });
                    }}
                    error={errorFor('sale.tax.recaptureRatePct')}
                  />
                  <NumberField
                    label={t('sale.landShare')}
                    suffix="%"
                    step={1}
                    value={a.tax.landValuePct}
                    onValueChange={(v) => {
                      if (v != null) onLandShareChange(v);
                    }}
                    description={t('sale.landHint')}
                    error={errorFor('rental.wealth.landValuePct')}
                  />
                </>
              ) : null}
            </div>
          </>
        ) : null}
      </Group>
    </div>
  );
}
