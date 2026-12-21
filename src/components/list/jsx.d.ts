import type { KpziJsxAttributes } from '../../core/react';
import type { KpziList, listProps } from './kpzi-list';

/** Attribute-level JSX typing for using `<kpzi-list>` directly in TSX. Derived from `listProps`. */
export type KpziListJsxAttributes = KpziJsxAttributes<KpziList, typeof listProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-list': KpziListJsxAttributes;
    }
  }
}
