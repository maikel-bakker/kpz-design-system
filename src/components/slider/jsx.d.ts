import type { KpziJsxAttributes } from '../../core/react';
import type { KpziSlider, sliderProps } from './kpzi-slider';

/** Attribute-level JSX typing for using `<kpzi-slider>` directly in TSX. Derived from `sliderProps`. */
export type KpziSliderJsxAttributes = KpziJsxAttributes<KpziSlider, typeof sliderProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-slider': KpziSliderJsxAttributes;
    }
  }
}
