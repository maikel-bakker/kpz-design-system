import { defineElement } from '../../core';
import { KpziFab } from './kpzi-fab';

export { KpziFab, KPZI_FAB_DEFAULT_VARIANT } from './kpzi-fab';
export type { KpziFabVariant } from './kpzi-fab';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-fab>` JSX typings.
export type { KpziFabJsxAttributes } from './jsx';

export const KPZI_FAB_TAG = 'kpzi-fab';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_FAB_TAG, KpziFab);
