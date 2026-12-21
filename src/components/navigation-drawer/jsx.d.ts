import type { KpziJsxAttributes } from '../../core/react';
import type { KpziNavigationDrawer, navigationDrawerProps } from './kpzi-navigation-drawer';

/** Attribute-level JSX typing for using `<kpzi-navigation-drawer>` directly in TSX. Derived from `navigationDrawerProps`. */
export type KpziNavigationDrawerJsxAttributes = KpziJsxAttributes<
  KpziNavigationDrawer,
  typeof navigationDrawerProps
>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-navigation-drawer': KpziNavigationDrawerJsxAttributes;
    }
  }
}
