import type { KpziJsxAttributes } from '../../core/react';
import type { KpziCarousel, carouselProps } from './kpzi-carousel';

/** Attribute-level JSX typing for using `<kpzi-carousel>` directly in TSX. Derived from `carouselProps`. */
export type KpziCarouselJsxAttributes = KpziJsxAttributes<KpziCarousel, typeof carouselProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-carousel': KpziCarouselJsxAttributes;
    }
  }
}
