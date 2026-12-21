import { defineElement } from '../../core';
import { KpziSlider } from './kpzi-slider';

export { KpziSlider } from './kpzi-slider';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-slider>` JSX typings.
export type { KpziSliderJsxAttributes } from './jsx';

export const KPZI_SLIDER_TAG = 'kpzi-slider';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_SLIDER_TAG, KpziSlider);
