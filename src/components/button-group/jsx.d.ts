import type { KpziJsxAttributes } from '../../core/react';
import type { KpziButtonGroup, buttonGroupProps } from './kpzi-button-group';

/** Attribute-level JSX typing for using `<kpzi-button-group>` directly in TSX. Derived from `buttonGroupProps`. */
export type KpziButtonGroupJsxAttributes = KpziJsxAttributes<
  KpziButtonGroup,
  typeof buttonGroupProps
>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-button-group': KpziButtonGroupJsxAttributes;
    }
  }
}
