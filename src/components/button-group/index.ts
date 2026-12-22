import { defineElement } from '../../core';
import { KpziButtonGroup } from './kpzi-button-group';

export { KpziButtonGroup } from './kpzi-button-group';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-button-group>` JSX typings.
export type { KpziButtonGroupJsxAttributes } from './jsx';

export const KPZI_BUTTON_GROUP_TAG = 'kpzi-button-group';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_BUTTON_GROUP_TAG, KpziButtonGroup);
