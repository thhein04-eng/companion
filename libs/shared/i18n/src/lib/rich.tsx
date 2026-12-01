import { Fragment, type ReactNode } from 'react';
import type { MessageKey, MessageParams } from './translate';
import type { TFunction } from './i18n-provider';

/**
 * Fills `{name}` placeholders in a translated template with React nodes, so a sentence whose
 * word order differs between languages (Burmese puts the verb last) can still embed live
 * elements such as inline editors. Unknown placeholders are left as written.
 */
export function interpolateNodes(
  template: string,
  nodes: Record<string, ReactNode>,
): ReactNode {
  const parts = template.split(/(\{\w+\})/g);
  return parts.map((part, i) => {
    const match = /^\{(\w+)\}$/.exec(part);
    const node = match && match[1] in nodes ? nodes[match[1]] : part;
    return <Fragment key={i}>{node}</Fragment>;
  });
}

/**
 * Picks the `.one` / `.other` variant of a plural message by `count` (both languages define both,
 * Burmese with the same text) and passes `count` as a parameter.
 */
export function tPlural(
  t: TFunction,
  base: string,
  count: number,
  params?: MessageParams,
): string {
  const key = `${base}.${count === 1 ? 'one' : 'other'}` as MessageKey;
  return t(key, { count, ...params });
}
