import type { KpziJsxAttributes } from '../../core/react';
import type { KpziFabMenu, fabMenuProps } from './kpzi-fab-menu';
import type { KpziFabMenuItem, fabMenuItemProps } from './kpzi-fab-menu-item';

/** JSX attribute types for `<kpzi-fab-menu>`, derived from its schema. */
export type KpziFabMenuJsxAttributes = KpziJsxAttributes<KpziFabMenu, typeof fabMenuProps>;

/** JSX attribute types for `<kpzi-fab-menu-item>`, derived from its schema. */
export type KpziFabMenuItemJsxAttributes = KpziJsxAttributes<
  KpziFabMenuItem,
  typeof fabMenuItemProps
>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-fab-menu': KpziFabMenuJsxAttributes;
      'kpzi-fab-menu-item': KpziFabMenuItemJsxAttributes;
    }
  }
}
