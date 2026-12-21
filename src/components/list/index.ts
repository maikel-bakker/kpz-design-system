import { defineElement } from '../../core';
import { KpziList } from './kpzi-list';

export { KpziList, KPZI_LIST_DEFAULT_VARIANT } from './kpzi-list';
export type { KpziListLines, KpziListVariant } from './kpzi-list';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-list>` JSX typings.
export type { KpziListJsxAttributes } from './jsx';

export const KPZI_LIST_TAG = 'kpzi-list';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_LIST_TAG, KpziList);
