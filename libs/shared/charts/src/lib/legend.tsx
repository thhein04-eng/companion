'use client';

import { useT } from 'shared-i18n';
import { colorVar, type ColorToken } from './types';

export interface LegendItem {
  label: string;
  color: ColorToken;
  emphasis?: 'primary' | 'context';
}

/** One wrapping row of swatch + label. Labels use secondary ink, never the series color. */
export function Legend({ items }: { items: LegendItem[] }) {
  const t = useT();
  return (
    <ul
      aria-label={t('chart.legend')}
      className="m-0 flex list-none flex-wrap gap-x-[14px] gap-y-1 p-0 text-small"
    >
      {items.map((item) => (
        <li
          key={item.label}
          className="flex items-center gap-1.5"
          style={{ color: 'var(--chart-ink-secondary)' }}
        >
          <span
            aria-hidden="true"
            data-swatch=""
            style={{
              display: 'inline-block',
              width: 10,
              height: item.emphasis === 'context' ? 2 : 10,
              borderRadius: item.emphasis === 'context' ? 1 : 2,
              backgroundColor: colorVar(item.color),
            }}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
