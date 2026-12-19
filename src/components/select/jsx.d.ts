import type { KpziJsxAttributes } from '../../core/react';
import type { KpziSelect, selectProps } from './kpzi-select';

/** Attribute-level JSX typing for using `<kpzi-select>` directly in TSX. Derived from `selectProps`. */
export type KpziSelectJsxAttributes = KpziJsxAttributes<KpziSelect, typeof selectProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-select': KpziSelectJsxAttributes;
    }
  }
}
