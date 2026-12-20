import type { KpziJsxAttributes } from '../../core/react';
import type { KpziChip, chipProps } from './kpzi-chip';
import type { KpziChipSet, chipSetProps } from './kpzi-chip-set';

export type KpziChipJsxAttributes = KpziJsxAttributes<KpziChip, typeof chipProps>;
export type KpziChipSetJsxAttributes = KpziJsxAttributes<KpziChipSet, typeof chipSetProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-chip': KpziChipJsxAttributes;
      'kpzi-chip-set': KpziChipSetJsxAttributes;
    }
  }
}
