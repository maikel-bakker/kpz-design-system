import type { KpziJsxAttributes } from '../../core/react';
import type { KpziCard, cardProps } from './kpzi-card';

/** Attribute-level JSX typing for using `<kpzi-card>` directly in TSX. Derived from `cardProps`. */
export type KpziCardJsxAttributes = KpziJsxAttributes<KpziCard, typeof cardProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-card': KpziCardJsxAttributes;
    }
  }
}
