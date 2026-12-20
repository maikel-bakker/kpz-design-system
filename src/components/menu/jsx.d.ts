import type { KpziJsxAttributes } from '../../core/react';
import type { KpziMenu, menuProps } from './kpzi-menu';
import type { KpziMenuItem, menuItemProps } from './kpzi-menu-item';

/** Attribute-level JSX typing for `<kpzi-menu>` in TSX. Derived from `menuProps`. */
export type KpziMenuJsxAttributes = KpziJsxAttributes<KpziMenu, typeof menuProps>;

/** Attribute-level JSX typing for `<kpzi-menu-item>` in TSX. Derived from `menuItemProps`. */
export type KpziMenuItemJsxAttributes = KpziJsxAttributes<KpziMenuItem, typeof menuItemProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-menu': KpziMenuJsxAttributes;
      'kpzi-menu-item': KpziMenuItemJsxAttributes;
    }
  }
}
