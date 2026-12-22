import { defineElement } from '../../core';
import { KpziToolbar } from './kpzi-toolbar';

export {
  KpziToolbar,
  KPZI_TOOLBAR_DEFAULT_ORIENTATION,
  KPZI_TOOLBAR_DEFAULT_VARIANT,
} from './kpzi-toolbar';
export type { KpziToolbarOrientation, KpziToolbarVariant } from './kpzi-toolbar';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-toolbar>` JSX typings.
export type { KpziToolbarJsxAttributes } from './jsx';

export const KPZI_TOOLBAR_TAG = 'kpzi-toolbar';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_TOOLBAR_TAG, KpziToolbar);
