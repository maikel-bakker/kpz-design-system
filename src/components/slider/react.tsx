import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { sliderProps } from './kpzi-slider';
import type { KpziSlider as KpziSliderElement } from './kpzi-slider';

/** Props of the React adapter: derived from `sliderProps`, plus standard HTML attributes and events. */
export type KpziSliderProps = KpziReactProps<KpziSliderElement, typeof sliderProps>;

/** Thin React adapter for `<kpzi-slider>`. All behaviour lives in the Web Component. */
export const KpziSlider = createReactAdapter<KpziSliderElement, typeof sliderProps>(
  'kpzi-slider',
  sliderProps,
  'KpziSlider',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-slider>` JSX typings.
export type { KpziSliderJsxAttributes } from './jsx';
