import { defineElement } from '../../core';
import { KpziSnackbar } from './kpzi-snackbar';

export { KpziSnackbar, KPZI_SNACKBAR_DEFAULT_VARIANT, showSnackbar } from './kpzi-snackbar';
export type {
  KpziSnackbarCloseReason,
  KpziSnackbarOptions,
  KpziSnackbarVariant,
} from './kpzi-snackbar';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-snackbar>` JSX typings.
export type { KpziSnackbarJsxAttributes } from './jsx';

export const KPZI_SNACKBAR_TAG = 'kpzi-snackbar';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_SNACKBAR_TAG, KpziSnackbar);
