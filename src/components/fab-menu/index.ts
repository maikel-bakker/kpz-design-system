import { defineElement } from '../../core';
import { KpziFabMenu } from './kpzi-fab-menu';
import { KpziFabMenuItem } from './kpzi-fab-menu-item';

export { KpziFabMenu, fabMenuProps } from './kpzi-fab-menu';
export type { KpziFabMenuSelectDetail } from './kpzi-fab-menu';
export { KpziFabMenuItem, fabMenuItemProps } from './kpzi-fab-menu-item';
// Re-exported so the declaration output keeps the import that loads the JSX typings.
export type { KpziFabMenuJsxAttributes, KpziFabMenuItemJsxAttributes } from './jsx';

export const KPZI_FAB_MENU_TAG = 'kpzi-fab-menu';
export const KPZI_FAB_MENU_ITEM_TAG = 'kpzi-fab-menu-item';

defineElement(KPZI_FAB_MENU_ITEM_TAG, KpziFabMenuItem);
defineElement(KPZI_FAB_MENU_TAG, KpziFabMenu);
