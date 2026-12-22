import { defineElement } from '../../core';
import '../icon/index';
import '../../icons/chevron-forward';
import { KpziCarousel } from './kpzi-carousel';

export { KpziCarousel, KPZI_CAROUSEL_DEFAULT_VARIANT, carouselProps } from './kpzi-carousel';
export type { KpziCarouselVariant } from './kpzi-carousel';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-carousel>` JSX typings.
export type { KpziCarouselJsxAttributes } from './jsx';

export const KPZI_CAROUSEL_TAG = 'kpzi-carousel';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_CAROUSEL_TAG, KpziCarousel);
