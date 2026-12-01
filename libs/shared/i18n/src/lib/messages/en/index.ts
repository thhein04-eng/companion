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

/**
 * The English reference catalogue (spec 016 data-model "MessageCatalogue"). Feature files are
 * spread in here; `MessageKey` derives from the result, so the Burmese catalogue fails to
 * type-check when it lacks a key.
 */
export const en = { ...core, ...common, ...rental, ...rentRoll, ...deal, ...amort, ...msg, ...da, ...msg2, ...fin, ...msg3, ...wealth, ...pf, ...sale, ...refi, ...sens, ...rchart, ...glossary, ...notfound, ...misc } as const;

export type MessageKey = keyof typeof en;
