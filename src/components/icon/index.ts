import { defineElement } from '../../core';
import { KpziIcon } from './kpzi-icon';

export { KpziIcon, KPZI_ICON_DEFAULT_SIZE } from './kpzi-icon';
export type { KpziIconSize } from './kpzi-icon';
export { KPZI_ICON_VIEW_BOX, getIcon, onIconRegistered, registerIcon } from './registry';
export type { KpziIconDefinition } from './registry';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-icon>` JSX typings.
export type { KpziIconJsxAttributes } from './jsx';

export const KPZI_ICON_TAG = 'kpzi-icon';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_ICON_TAG, KpziIcon);
