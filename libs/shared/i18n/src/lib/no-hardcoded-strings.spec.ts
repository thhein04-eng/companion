import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

/**
 * Guards spec 016 FR-004 / SC-002: user-visible text lives in the catalogues, not in components.
 * It scans the UI libraries and the app for string-literal text props and plain JSX text. Add a
 * file to ALLOWED only for text that is never translated (brand names, symbols, code samples).
 */

const ROOT = resolve(__dirname, '../../../../..');
const DIRS = [
  'libs/shared/ui/src',
  'libs/shared/charts/src',
  'libs/amortization/ui/src',
  'libs/deal-analyzer/ui/src',
  'apps/amortization-calculator/src',
];

/** `path::snippet` pairs that are intentionally not translated. */
const ALLOWED: string[] = [
  // Brand name shown in the page metadata only (English metadata is deliberate, spec 016 FR-009).
  'apps/amortization-calculator/src/app/layout.tsx::Companion',
  // Abbreviation shown the same in every language:
  'libs/deal-analyzer/ui/src/lib/dscr-card.tsx::>DSCR<',
];

const TEXT_PROPS =
  /\b(aria-label|title|placeholder|label|description|lede|eyebrow|caption|hint|note|message|suffix)="([A-Za-z][^"]*)"/g;
/** Text between a tag's `>` and the next `<` on one line, with letters and no expression. */
const JSX_TEXT = />[^\S\n]*([A-Za-z][A-Za-z ,.'’&;:!?%-]{2,}[A-Za-z.!?])[^\S\n]*</g;

function files(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === 'out-tsc') continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...files(path));
    else if (/\.tsx$/.test(name) && !/\.(spec|test)\.tsx$/.test(name)) out.push(path);
  }
  return out;
}

function violations(): string[] {
  const found: string[] = [];
  for (const dir of DIRS) {
    for (const file of files(join(ROOT, dir))) {
      const rel = relative(ROOT, file);
      const source = readFileSync(file, 'utf8')
        // Ignore comments, including JSX comments.
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '');
      for (const re of [TEXT_PROPS, JSX_TEXT]) {
        re.lastIndex = 0;
        for (const match of source.matchAll(re)) {
          const snippet = match[0].trim();
          // `> extends Foo<` is a TypeScript generic, not text.
          if (/\bextends\b/.test(snippet)) continue;
          if (ALLOWED.some((a) => a === `${rel}::${snippet}` || a === `::${snippet}`)) continue;
          if (ALLOWED.some((a) => a.startsWith(`${rel}::`) && snippet.includes(a.split('::')[1]))) continue;
          found.push(`${rel}: ${snippet}`);
        }
      }
    }
  }
  return found;
}

describe('no hard-coded user-visible strings (spec 016 SC-002)', () => {
  it('finds none in the UI libraries and the app', () => {
    expect(violations()).toEqual([]);
  });
});
