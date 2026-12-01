import type { DealFieldKey } from 'shared-calculations';
import type { MessageKey } from 'shared-i18n';

/** The chips the Deal Strip can show (spec 010 data-model §C). `total` is read-only. */
export type DealChipKey =
  | 'homePrice'
  | 'downPayment'
  | 'principal'
  | 'annualInterestRatePct'
  | 'termMonths'
  | 'rental.grossMonthlyRent'
  | 'total';

/** Chip order when a page pins nothing: data-model §A order, then the total. */
export const DEFAULT_CHIP_ORDER: DealChipKey[] = [
  'homePrice',
  'downPayment',
  'principal',
  'annualInterestRatePct',
  'termMonths',
  'rental.grossMonthlyRent',
  'total',
];

export interface MissingRequirement {
  field: DealFieldKey;
  /** Catalogue key of what the input unlocks: "+ Add rent to unlock {unlocks}". */
  unlocks: MessageKey;
}

export interface PageProfile {
  pageId:
    | 'amortization'
    | 'deal-analyzer'
    | 'financing'
    | 'wealth'
    | 'pro-forma'
    | 'sale'
    | 'sensitivity'
    | 'refinance';
  /** Shown first, in this order, in accent style. */
  pinned: DealChipKey[];
  /** Shown last, de-emphasized, still editable. */
  muted: DealChipKey[];
  /** Missing-input chips (US3). */
  requires: MissingRequirement[];
}

/** The page's headline metric, previewed in chip popovers and the sheet (data-model §D). */
export interface Headline {
  label: string;
  value: number | null;
  naReason: string | null;
  format: (n: number) => string;
  betterWhen: 'higher' | 'lower';
}

/** One part of the total monthly payment (US4 payment bar). */
export interface PaymentPart {
  field: DealFieldKey | 'principalAndInterest';
  label: string;
  monthly: number;
}

export interface DealPayment {
  principalAndInterest: number;
  total: number;
  parts: PaymentPart[];
  pmiDropPeriod: number | null;
}

export const AMORTIZATION_PROFILE: PageProfile = {
  pageId: 'amortization',
  pinned: ['principal', 'annualInterestRatePct', 'termMonths', 'total'],
  muted: ['rental.grossMonthlyRent'],
  requires: [],
};

export const DEAL_ANALYZER_PROFILE: PageProfile = {
  pageId: 'deal-analyzer',
  pinned: ['homePrice', 'downPayment', 'rental.grossMonthlyRent', 'total'],
  muted: [],
  requires: [{ field: 'rental.grossMonthlyRent', unlocks: 'unlock.cashFlow' }],
};

export const FINANCING_PROFILE: PageProfile = {
  pageId: 'financing',
  pinned: ['annualInterestRatePct', 'termMonths', 'rental.grossMonthlyRent'],
  muted: [],
  requires: [{ field: 'rental.grossMonthlyRent', unlocks: 'unlock.dscr' }],
};

export const WEALTH_PROFILE: PageProfile = {
  pageId: 'wealth',
  pinned: ['homePrice', 'downPayment', 'rental.grossMonthlyRent'],
  muted: [],
  requires: [
    { field: 'homePrice', unlocks: 'unlock.equity' },
    { field: 'rental.grossMonthlyRent', unlocks: 'unlock.netWorth' },
  ],
};

export const PRO_FORMA_PROFILE: PageProfile = {
  pageId: 'pro-forma',
  pinned: ['homePrice', 'rental.grossMonthlyRent', 'annualInterestRatePct'],
  muted: [],
  requires: [
    { field: 'homePrice', unlocks: 'unlock.salePrice' },
    { field: 'rental.grossMonthlyRent', unlocks: 'unlock.irr' },
  ],
};

/** Sale Profit & Exit Analyzer (spec 013). Rent is optional: a non-rental sale still works. */
export const SALE_PROFILE: PageProfile = {
  pageId: 'sale',
  pinned: ['homePrice', 'downPayment', 'annualInterestRatePct'],
  muted: [],
  requires: [{ field: 'homePrice', unlocks: 'unlock.salePrice' }],
};

/** Sensitivity Matrix & Max Allowable Offer (spec 017). Needs price, down payment and rent. */
export const SENSITIVITY_PROFILE: PageProfile = {
  pageId: 'sensitivity',
  pinned: [
    'annualInterestRatePct',
    'homePrice',
    'downPayment',
    'rental.grossMonthlyRent',
  ],
  muted: [],
  requires: [
    { field: 'homePrice', unlocks: 'unlock.grid' },
    { field: 'downPayment', unlocks: 'unlock.grid' },
    { field: 'rental.grossMonthlyRent', unlocks: 'unlock.grid' },
  ],
};

/**
 * Refinance & BRRRR Modeling (spec 014). Rent is optional: it unlocks cash-on-cash. The prompt is
 * static, so it also shows in Rate-drop mode, where cash-on-cash is not displayed; that is accepted.
 */
export const REFINANCE_PROFILE: PageProfile = {
  pageId: 'refinance',
  pinned: ['homePrice', 'downPayment', 'annualInterestRatePct'],
  muted: [],
  requires: [
    { field: 'rental.grossMonthlyRent', unlocks: 'unlock.cashOnCash' },
  ],
};

/**
 * Chip order (data-model §C): `pinned` in its listed order (which may include `total`), then
 * every other chip in §A order, then `muted`, then `total` last only if it isn't pinned.
 */
export function chipOrder(profile: PageProfile): DealChipKey[] {
  const rest = DEFAULT_CHIP_ORDER.filter(
    (k) =>
      k !== 'total' &&
      !profile.pinned.includes(k) &&
      !profile.muted.includes(k),
  );
  const tail: DealChipKey[] = profile.pinned.includes('total') ? [] : ['total'];
  return [...profile.pinned, ...rest, ...profile.muted, ...tail];
}
