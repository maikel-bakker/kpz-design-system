/**
 * Shadow styles for <kpzi-slider>.
 *
 * The visual styles are the HTML/CSS layer in `slider.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import sliderLayerStyles from './slider.css?inline';

// TODO: the real variants. Each value is a `.kpzi-slider--<value>` modifier in slider.css.
export const SLIDER_VARIANTS = ['default'] as const;

/** The HTML/CSS layer, adopted first. */
export const sliderStyles: string = sliderLayerStyles;

/** Component-only rules, adopted after the layer. */
export const sliderHostStyles = `
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}
`;
