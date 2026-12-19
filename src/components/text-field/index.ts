import { defineElement } from '../../core';
import { KpziTextField } from './kpzi-text-field';

export { KpziTextField, KPZI_TEXT_FIELD_DEFAULT_TYPE } from './kpzi-text-field';
export type { KpziTextFieldType } from './kpzi-text-field';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-text-field>` JSX typings.
export type { KpziTextFieldJsxAttributes } from './jsx';

export const KPZI_TEXT_FIELD_TAG = 'kpzi-text-field';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_TEXT_FIELD_TAG, KpziTextField);
