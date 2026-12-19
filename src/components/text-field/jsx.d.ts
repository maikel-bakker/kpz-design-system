import type { KpziJsxAttributes } from '../../core/react';
import type { KpziTextField, textFieldProps } from './kpzi-text-field';

/** Attribute-level JSX typing for using `<kpzi-text-field>` directly in TSX. Derived from `textFieldProps`. */
export type KpziTextFieldJsxAttributes = KpziJsxAttributes<KpziTextField, typeof textFieldProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-text-field': KpziTextFieldJsxAttributes;
    }
  }
}
