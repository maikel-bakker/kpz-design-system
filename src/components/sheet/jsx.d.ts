import type { KpziJsxAttributes } from '../../core/react';
import type { KpziSheet, sheetProps } from './kpzi-sheet';

/** Attribute-level JSX typing for using `<kpzi-sheet>` directly in TSX. Derived from `sheetProps`. */
export type KpziSheetJsxAttributes = KpziJsxAttributes<KpziSheet, typeof sheetProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-sheet': KpziSheetJsxAttributes;
    }
  }
}
