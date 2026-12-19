import type { KpziJsxAttributes } from '../../core/react';
import type { KpziRadio, radioProps } from './kpzi-radio';
import type { KpziRadioGroup, radioGroupProps } from './kpzi-radio-group';

/** Attribute-level JSX typing for `<kpzi-radio-group>` in TSX. Derived from `radioGroupProps`. */
export type KpziRadioGroupJsxAttributes = KpziJsxAttributes<KpziRadioGroup, typeof radioGroupProps>;

/** Attribute-level JSX typing for `<kpzi-radio>` in TSX. Derived from `radioProps`. */
export type KpziRadioJsxAttributes = KpziJsxAttributes<KpziRadio, typeof radioProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-radio-group': KpziRadioGroupJsxAttributes;
      'kpzi-radio': KpziRadioJsxAttributes;
    }
  }
}
