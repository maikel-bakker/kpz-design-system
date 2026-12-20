import type { KpziJsxAttributes } from '../../core/react';
import type { KpziSnackbar, snackbarProps } from './kpzi-snackbar';

/** Attribute-level JSX typing for using `<kpzi-snackbar>` directly in TSX. Derived from `snackbarProps`. */
export type KpziSnackbarJsxAttributes = KpziJsxAttributes<KpziSnackbar, typeof snackbarProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-snackbar': KpziSnackbarJsxAttributes;
    }
  }
}
