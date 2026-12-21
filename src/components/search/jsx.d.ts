import type { KpziJsxAttributes } from '../../core/react';
import type { KpziSearch, searchProps } from './kpzi-search';

/** Attribute-level JSX typing for using `<kpzi-search>` directly in TSX. Derived from `searchProps`. */
export type KpziSearchJsxAttributes = KpziJsxAttributes<KpziSearch, typeof searchProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-search': KpziSearchJsxAttributes;
    }
  }
}
