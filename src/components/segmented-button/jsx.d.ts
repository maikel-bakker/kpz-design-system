import type { KpziJsxAttributes } from '../../core/react';
import type { KpziSegmentedButton, segmentedButtonProps } from './kpzi-segmented-button';
import type { KpziSegment, segmentProps } from './kpzi-segment';

/** Attribute-level JSX typing for using `<kpzi-segmented-button>` directly in TSX. Derived from `segmentedButtonProps`. */
export type KpziSegmentedButtonJsxAttributes = KpziJsxAttributes<
  KpziSegmentedButton,
  typeof segmentedButtonProps
>;
export type KpziSegmentJsxAttributes = KpziJsxAttributes<KpziSegment, typeof segmentProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-segmented-button': KpziSegmentedButtonJsxAttributes;
      'kpzi-segment': KpziSegmentJsxAttributes;
    }
  }
}
