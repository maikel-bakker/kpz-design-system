import { defineElement } from '../../core';
import { KpziSelect } from './kpzi-select';

export { KpziSelect } from './kpzi-select';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-select>` JSX typings.
export type { KpziSelectJsxAttributes } from './jsx';

export const KPZI_SELECT_TAG = 'kpzi-select';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_SELECT_TAG, KpziSelect);
