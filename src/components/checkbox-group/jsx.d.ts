import type { KpziJsxAttributes } from '../../core/react';
import type { KpziCheckboxGroup, checkboxGroupProps } from './kpzi-checkbox-group';

/** Attribute-level JSX typing for using `<kpzi-checkbox-group>` directly in TSX. Derived from `checkboxGroupProps`. */
export type KpziCheckboxGroupJsxAttributes = KpziJsxAttributes<
  KpziCheckboxGroup,
  typeof checkboxGroupProps
>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-checkbox-group': KpziCheckboxGroupJsxAttributes;
    }
  }
}
