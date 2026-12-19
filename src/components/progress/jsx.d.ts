import type { KpziJsxAttributes } from '../../core/react';
import type { KpziProgress, progressProps } from './kpzi-progress';

/** Attribute-level JSX typing for using `<kpzi-progress>` directly in TSX. Derived from `progressProps`. */
export type KpziProgressJsxAttributes = KpziJsxAttributes<KpziProgress, typeof progressProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-progress': KpziProgressJsxAttributes;
    }
  }
}
