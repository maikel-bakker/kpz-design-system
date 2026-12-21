import type { KpziJsxAttributes } from '../../core/react';
import type { KpziListItem, listItemProps } from './kpzi-list-item';

/** Attribute-level JSX typing for using `<kpzi-list-item>` directly in TSX. Derived from `listItemProps`. */
export type KpziListItemJsxAttributes = KpziJsxAttributes<KpziListItem, typeof listItemProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-list-item': KpziListItemJsxAttributes;
    }
  }
}
