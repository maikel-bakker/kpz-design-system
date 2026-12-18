import type { KpziJsxAttributes } from '../../core/react';
import type { KpziIcon, iconProps } from './kpzi-icon';

/** Attribute-level JSX typing for using `<kpzi-icon>` directly in TSX. Derived from `iconProps`. */
export type KpziIconJsxAttributes = KpziJsxAttributes<KpziIcon, typeof iconProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-icon': KpziIconJsxAttributes;
    }
  }
}
