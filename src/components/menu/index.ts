import { defineElement } from '../../core';
import { KpziMenu } from './kpzi-menu';
import { KpziMenuItem } from './kpzi-menu-item';

export { KpziMenu, KPZI_MENU_DEFAULT_PLACEMENT } from './kpzi-menu';
export type { KpziMenuPlacement, KpziMenuSelectDetail } from './kpzi-menu';
export { KpziMenuItem, KPZI_MENU_ITEM_DEFAULT_TYPE } from './kpzi-menu-item';
export type { KpziMenuItemType } from './kpzi-menu-item';
// Re-exported so the declaration output keeps the import that loads the JSX typings.
export type { KpziMenuItemJsxAttributes, KpziMenuJsxAttributes } from './jsx';

export const KPZI_MENU_TAG = 'kpzi-menu';
export const KPZI_MENU_ITEM_TAG = 'kpzi-menu-item';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate
// bundles). Items first, so the menu finds them upgraded.
defineElement(KPZI_MENU_ITEM_TAG, KpziMenuItem);
defineElement(KPZI_MENU_TAG, KpziMenu);
