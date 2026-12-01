'use client';

import Link from 'next/link';
import { useT } from 'shared-i18n';
import { PageHeader } from './ds/typography';

/** The 404 page body, translated (spec 016). */
export function NotFoundView() {
  const t = useT();
  return (
    <PageHeader
      eyebrow={t('notFound.eyebrow')}
      title={t('notFound.title')}
      lede={
        <>
          {t('notFound.body')}{' '}
          <Link
            href="/amortization"
            className="font-medium text-accent underline-offset-2 hover:underline"
          >
            {t('notFound.goTo', { page: t('nav.amortization') })}
          </Link>
        </>
      }
    />
  );
}
