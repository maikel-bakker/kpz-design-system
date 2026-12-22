import type { KpziJsxAttributes } from '../../core/react';
import type { KpziToolbar, toolbarProps } from './kpzi-toolbar';

/** Attribute-level JSX typing for using `<kpzi-toolbar>` directly in TSX. Derived from `toolbarProps`. */
export type KpziToolbarJsxAttributes = KpziJsxAttributes<KpziToolbar, typeof toolbarProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-toolbar': KpziToolbarJsxAttributes;
    }
  }
}
