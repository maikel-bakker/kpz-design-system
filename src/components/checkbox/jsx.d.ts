import type { KpziJsxAttributes } from '../../core/react';
import type { KpziCheckbox, checkboxProps } from './kpzi-checkbox';

/** Attribute-level JSX typing for using `<kpzi-checkbox>` directly in TSX. Derived from `checkboxProps`. */
export type KpziCheckboxJsxAttributes = KpziJsxAttributes<KpziCheckbox, typeof checkboxProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-checkbox': KpziCheckboxJsxAttributes;
    }
  }
}
