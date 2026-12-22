import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { carouselProps } from './kpzi-carousel';
import type { KpziCarousel as KpziCarouselElement } from './kpzi-carousel';

/** Props of the React adapter: derived from `carouselProps`, plus standard HTML attributes and events. */
export type KpziCarouselProps = KpziReactProps<KpziCarouselElement, typeof carouselProps>;

/** Thin React adapter for `<kpzi-carousel>`. All behaviour lives in the Web Component. */
export const KpziCarousel = createReactAdapter<KpziCarouselElement, typeof carouselProps>(
  'kpzi-carousel',
  carouselProps,
  'KpziCarousel',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-carousel>` JSX typings.
export type { KpziCarouselJsxAttributes } from './jsx';
