import type { GlossaryOverlay } from './glossary-types';
import { LOAN_MY } from './glossary-my-loan';
import { RENTAL_MY } from './glossary-my-rental';
import { RETURNS_RULES_MY } from './glossary-my-returns-rules';
import { FINANCING_MY } from './glossary-my-financing';
import { EXIT_MY } from './glossary-my-exit';
import { WEALTH_MY } from './glossary-my-wealth';
import { SALE_TAX_MY } from './glossary-my-sale-tax';

/**
 * Burmese glossary text by entry id (spec 016 US4). Entries missing here show their English text;
 * `glossary-entries.spec.ts` asserts every English entry has a Burmese overlay.
 */
export const GLOSSARY_MY: Record<string, GlossaryOverlay> = {
  ...LOAN_MY,
  ...RENTAL_MY,
  ...RETURNS_RULES_MY,
  ...FINANCING_MY,
  ...EXIT_MY,
  ...WEALTH_MY,
  ...SALE_TAX_MY,
};
