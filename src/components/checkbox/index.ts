import { defineElement } from '../../core';
import { KpziCheckbox } from './kpzi-checkbox';

export { KpziCheckbox, KPZI_CHECKBOX_DEFAULT_VALUE } from './kpzi-checkbox';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-checkbox>` JSX typings.
export type { KpziCheckboxJsxAttributes } from './jsx';

export const KPZI_CHECKBOX_TAG = 'kpzi-checkbox';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_CHECKBOX_TAG, KpziCheckbox);
