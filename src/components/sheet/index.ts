import { defineElement } from '../../core';
import { KpziSheet } from './kpzi-sheet';

export { KpziSheet } from './kpzi-sheet';
export type { KpziSheetDetent, KpziSheetSide } from './kpzi-sheet';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-sheet>` JSX typings.
export type { KpziSheetJsxAttributes } from './jsx';

export const KPZI_SHEET_TAG = 'kpzi-sheet';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_SHEET_TAG, KpziSheet);
