import { defineElement } from '../../core';
import { KpziListItem } from './kpzi-list-item';

export { KpziListItem, KPZI_LIST_ITEM_DEFAULT_VARIANT } from './kpzi-list-item';
export type { KpziListItemVariant } from './kpzi-list-item';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-list-item>` JSX typings.
export type { KpziListItemJsxAttributes } from './jsx';

export const KPZI_LIST_ITEM_TAG = 'kpzi-list-item';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_LIST_ITEM_TAG, KpziListItem);
