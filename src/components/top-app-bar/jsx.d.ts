import type { KpziJsxAttributes } from '../../core/react';
import type { KpziTopAppBar, topAppBarProps } from './kpzi-top-app-bar';

/** Attribute-level JSX typing for using `<kpzi-top-app-bar>` directly in TSX. Derived from `topAppBarProps`. */
export type KpziTopAppBarJsxAttributes = KpziJsxAttributes<KpziTopAppBar, typeof topAppBarProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-top-app-bar': KpziTopAppBarJsxAttributes;
    }
  }
}
