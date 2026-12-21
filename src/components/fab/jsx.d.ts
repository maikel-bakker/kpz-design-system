import type { KpziJsxAttributes } from '../../core/react';
import type { KpziFab, fabProps } from './kpzi-fab';

/** Attribute-level JSX typing for using `<kpzi-fab>` directly in TSX. Derived from `fabProps`. */
export type KpziFabJsxAttributes = KpziJsxAttributes<KpziFab, typeof fabProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-fab': KpziFabJsxAttributes;
    }
  }
}
