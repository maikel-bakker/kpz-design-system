import { defineElement } from '../../core';
import { KpziDialog } from './kpzi-dialog';

export { KpziDialog } from './kpzi-dialog';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-dialog>` JSX typings.
export type { KpziDialogJsxAttributes } from './jsx';

export const KPZI_DIALOG_TAG = 'kpzi-dialog';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_DIALOG_TAG, KpziDialog);
