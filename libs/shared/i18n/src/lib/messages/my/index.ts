import type { MessageKey } from '../en';
import { core } from './core';
import { misc } from './misc';
import { notfound } from './notfound';
import { glossary } from './glossary';
import { rchart } from './rchart';
import { sens } from './sens';
import { refi } from './refi';
import { sale } from './sale';
import { pf } from './pf';
import { wealth } from './wealth';
import { msg3 } from './msg3';
import { fin } from './fin';
import { msg2 } from './msg2';
import { da } from './da';
import { msg } from './msg';
import { amort } from './amort';
import { deal } from './deal';
import { rentRoll } from './rentRoll';
import { rental } from './rental';
import { common } from './common';

/** The Burmese catalogue; must define every `MessageKey` (checked by the compiler and parity test). */
export const my: Record<MessageKey, string> = { ...core, ...common, ...rental, ...rentRoll, ...deal, ...amort, ...msg, ...da, ...msg2, ...fin, ...msg3, ...wealth, ...pf, ...sale, ...refi, ...sens, ...rchart, ...glossary, ...notfound, ...misc };
