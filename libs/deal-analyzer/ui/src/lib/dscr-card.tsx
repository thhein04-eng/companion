'use client';

import { translate, useT, useTx, type TFunction } from 'shared-i18n';
import { Popover, PopoverContent, PopoverTrigger } from '@ui-sdk/react/popover';
import { DSCR_PRESETS, type DscrResult } from 'deal-analyzer-calculations';
import { NumberField, Ripple, currency } from 'shared-ui';
import { GlossaryLink } from './glossary-link';
import { formatDscr, formatDscrMinimum } from './format-dscr';
import { StatusPill, type RuleStatus } from './rule-indicator';
import { SegmentedOptions } from './segmented-options';

export interface DscrCardProps {
  dscr: DscrResult;
  /** Writes `rental.dscrMinimum`. */
  onMinimumChange: (value: number) => void;
  /** The raw stored minimum, for the input (`undefined` = default 1.25). */
  minimumInput: number | undefined;
  minimumError: string | null;
}

type PresetValue = '1.15' | '1.20' | '1.25';
const PRESET_OPTIONS = DSCR_PRESETS.map((preset) => ({
  value: preset.toFixed(2) as PresetValue,
  label: formatDscrMinimum(preset),
}));

/** The pass/fail/N/A status and its words for one DSCR result. */
export function dscrStatus(
  dscr: DscrResult,
  t: TFunction = (key, params) => translate('en', key, params),
): {
  status: RuleStatus;
  text: string;
} {
  if (dscr.value == null || dscr.minimum == null || dscr.meetsMinimum == null) {
    return { status: 'na', text: t('da.na') };
  }
  const min = formatDscrMinimum(dscr.minimum);
  return dscr.meetsMinimum
    ? { status: 'pass', text: t('da.dscrMeets', { min }) }
    : { status: 'fail', text: t('da.dscrBelow', { min }) };
}

/** DSCR = annual NOI ÷ annual P&I, tested against a lender minimum (spec 006 User Story 1). */
export function DscrCard({
  dscr,
  onMinimumChange,
  minimumInput,
  minimumError,
}: DscrCardProps) {
  const t = useT();
  const tx = useTx();
  const { status, text } = dscrStatus(dscr, t);
  const minimum = minimumInput ?? 1.25;
  const checkedPreset =
    PRESET_OPTIONS.find((o) => Number(o.value) === minimum)?.value ?? null;

  return (
    <div
      data-testid="dscr"
      className={`flex flex-col gap-2 rounded-xl border bg-surface p-[18px] ${
        status === 'fail' ? 'border-bad' : 'border-line'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-fg">DSCR</span>
        <div className="flex items-center gap-1.5">
          <StatusPill status={status} text={text} data-testid="dscr-status" />
          <Popover openOnHover>
            <PopoverTrigger
              aria-label={t('da.aboutDscr')}
              className="flex h-5 w-5 items-center justify-center rounded-full border border-line text-xs text-muted hover:bg-sunk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              i
            </PopoverTrigger>
            <PopoverContent
              side="top"
              sideOffset={6}
              className="max-w-xs rounded-md border border-line bg-surface px-3 py-2 text-xs text-fg shadow-float"
            >
              {t('da.dscrInfo')}
              <GlossaryLink id="dscr" />
            </PopoverContent>
          </Popover>
        </div>
      </div>
      <span
        className={`num font-display text-[20px] font-semibold ${
          status === 'fail' ? 'text-bad' : ''
        }`}
      >
        <Ripple value={dscr.value}>
          {dscr.value != null ? formatDscr(dscr.value) : t('da.na')}
        </Ripple>
      </span>
      {dscr.naReason ? (
        <p className="text-xs text-muted">{tx(dscr.naReason)}</p>
      ) : null}
      {dscr.coversDebtService === false ? (
        <p className="text-xs font-medium text-bad">{t('da.dscrNoCover')}</p>
      ) : null}
      {dscr.meetsMinimum === false && dscr.minimum != null ? (
        <p data-testid="dscr-rent-needed" className="text-xs text-fg">
          {dscr.rentForMinimum != null
            ? t('da.rentNeeded', {
                min: formatDscrMinimum(dscr.minimum),
                amount: currency.format(dscr.rentForMinimum),
              })
            : tx(dscr.rentForMinimumNaReason ?? '')}
        </p>
      ) : null}
      <div className="flex flex-col gap-2 border-t border-line pt-2">
        <SegmentedOptions
          label={t('da.minDscr')}
          value={checkedPreset}
          options={PRESET_OPTIONS}
          onValueChange={(v) => onMinimumChange(Number(v))}
          data-testid="dscr-minimum-presets"
        />
        {/* No min/max: the SDK clamps on commit, which would hide the range error.
            step 0.01 snaps to two decimals (FR-002). */}
        <NumberField
          label={t('da.customMin')}
          suffix="×"
          step={0.01}
          value={minimum}
          onValueChange={(v) => {
            if (v != null) onMinimumChange(v);
          }}
          error={minimumError ?? undefined}
        />
      </div>
    </div>
  );
}
