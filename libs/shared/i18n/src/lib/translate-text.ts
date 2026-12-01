import type { Locale } from './locale';
import { en } from './messages/en';
import { translate, type MessageKey } from './translate';

/**
 * Translates English prose produced by the calculation libraries (validation messages and "not
 * available" reasons). Those libs stay framework- and language-free (Constitution I/II), so the
 * presentation layer maps their text back to catalogue keys: every `msg.*` entry's English text
 * is either matched exactly or, when it holds `{params}`, as a pattern. Unknown text is returned
 * unchanged, which keeps a new English message readable until its translation is added.
 */

const EXACT = new Map<string, MessageKey>();
const PATTERNS: { re: RegExp; key: MessageKey; literal: number }[] = [];

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

for (const [key, text] of Object.entries(en)) {
  if (!key.startsWith('msg.')) continue;
  if (!text.includes('{')) {
    EXACT.set(text, key as MessageKey);
    continue;
  }
  const source = text
    .split(/(\{\w+\})/g)
    .map((part) => {
      const m = /^\{(\w+)\}$/.exec(part);
      return m ? `(?<${m[1]}>.+?)` : escapeRe(part);
    })
    .join('');
  PATTERNS.push({
    re: new RegExp(`^${source}$`),
    key: key as MessageKey,
    literal: text.replace(/\{\w+\}/g, '').length,
  });
}
// Most specific first: a label-only pattern such as "Custom expense {n}" would otherwise swallow
// a whole message like "Custom expense 1 cannot be negative." as its `{n}`.
PATTERNS.sort((a, b) => b.literal - a.literal);

export function translateText(locale: Locale, text: string): string {
  if (locale === 'en' || !text) return text;
  const exact = EXACT.get(text);
  if (exact) return translate(locale, exact);
  for (const { re, key } of PATTERNS) {
    const match = re.exec(text);
    if (!match?.groups) continue;
    const params = Object.fromEntries(
      Object.entries(match.groups).map(([name, value]) => [
        name,
        // Parameters are usually field labels ("Vacancy rate", "Custom expense 1"), translate
        // those too; a value equal to the whole text cannot recurse forever.
        value === text ? value : translateText(locale, value),
      ]),
    );
    return translate(locale, key, params);
  }
  return text;
}
