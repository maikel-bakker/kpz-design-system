import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { fabMenuProps } from './kpzi-fab-menu';
import type { KpziFabMenu as KpziFabMenuElement } from './kpzi-fab-menu';
import { fabMenuItemProps } from './kpzi-fab-menu-item';
import type { KpziFabMenuItem as KpziFabMenuItemElement } from './kpzi-fab-menu-item';

/** Props of the FAB menu adapter, derived from `fabMenuProps`. */
export type KpziFabMenuProps = KpziReactProps<KpziFabMenuElement, typeof fabMenuProps>;

/** Props of a FAB menu item adapter, derived from `fabMenuItemProps`. */
export type KpziFabMenuItemProps = KpziReactProps<KpziFabMenuItemElement, typeof fabMenuItemProps>;

/** Thin React adapter for `<kpzi-fab-menu>`. All behaviour lives in the Web Component. */
export const KpziFabMenu = createReactAdapter<KpziFabMenuElement, typeof fabMenuProps>(
  'kpzi-fab-menu',
  fabMenuProps,
  'KpziFabMenu',
);

/** Thin React adapter for `<kpzi-fab-menu-item>`. Use inside `KpziFabMenu`. */
export const KpziFabMenuItem = createReactAdapter<KpziFabMenuItemElement, typeof fabMenuItemProps>(
  'kpzi-fab-menu-item',
  fabMenuItemProps,
  'KpziFabMenuItem',
);

export type { KpziFabMenuJsxAttributes, KpziFabMenuItemJsxAttributes } from './jsx';
