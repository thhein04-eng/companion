'use client';

import { useEffect } from 'react';
import { translate, useT, type MessageKey, type TFunction } from 'shared-i18n';
import { useDealLabels } from './deal-labels';
import { useDealEditsOptional, type ChangeRecord } from 'shared-data-access';
import { dismissToast, showToast } from '../ds/toast';

const TOAST_ID = 'deal-change';

/** The toast title. Rental-panel and sale edits have no single value to show (spec 013 T008). */
export function dealChangeTitle(
  change: Pick<ChangeRecord, 'field' | 'label' | 'oldDisplay' | 'newDisplay'>,
  t: TFunction = (key, params) => translate('en', key, params),
  localize: (text: string) => string = (s) => s,
): string {
  if (change.field === 'rental') return t('deal.rentalChanged');
  if (change.field === 'sale') return t('deal.saleChanged');
  if (change.field === 'refinance') return t('deal.refinanceChanged');
  return t('deal.fieldChanged', {
    label: t(`field.${change.field}` as MessageKey),
    from: localize(change.oldDisplay),
    to: localize(change.newDisplay),
  });
}

/**
 * "Rent changed $3,200 → $3,500 · Undo" after every shared-input change (spec 010 FR-030/031).
 * One toast id, so a coalesced edit updates the toast in place; switching or removing the
 * scenario (record dropped) or undoing dismisses it. Rendered once in AppShell, so it survives
 * client-side navigation.
 */
export function DealChangeToast() {
  const t = useT();
  const { localizeDisplay } = useDealLabels();
  const edits = useDealEditsOptional();
  const change = edits?.lastChange ?? null;
  const undo = edits?.undo;
  const dismiss = edits?.dismiss;

  useEffect(() => {
    if (!change) {
      dismissToast(TOAST_ID);
      return;
    }
    showToast({
      id: TOAST_ID,
      title: dealChangeTitle(change, t, localizeDisplay),
      actionLabel: t('deal.undo'),
      onAction: () => undo?.(),
      duration: 6000,
      onDismiss: () => dismiss?.(),
    });
  }, [change, undo, dismiss, t, localizeDisplay]);

  return null;
}
