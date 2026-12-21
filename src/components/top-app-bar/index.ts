import { defineElement } from '../../core';
import { KpziTopAppBar } from './kpzi-top-app-bar';

export { KpziTopAppBar, KPZI_TOP_APP_BAR_DEFAULT_VARIANT } from './kpzi-top-app-bar';
export type { KpziTopAppBarVariant } from './kpzi-top-app-bar';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-top-app-bar>` JSX typings.
export type { KpziTopAppBarJsxAttributes } from './jsx';

export const KPZI_TOP_APP_BAR_TAG = 'kpzi-top-app-bar';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_TOP_APP_BAR_TAG, KpziTopAppBar);
