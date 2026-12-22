import { defineElement } from '../../core';
import '../checkbox';
import { KpziCheckboxGroup } from './kpzi-checkbox-group';

export { KpziCheckboxGroup } from './kpzi-checkbox-group';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-checkbox-group>` JSX typings.
export type { KpziCheckboxGroupJsxAttributes } from './jsx';

export const KPZI_CHECKBOX_GROUP_TAG = 'kpzi-checkbox-group';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_CHECKBOX_GROUP_TAG, KpziCheckboxGroup);
