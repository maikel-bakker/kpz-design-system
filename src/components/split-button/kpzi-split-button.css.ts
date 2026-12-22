/**
 * Shadow styles for <kpzi-split-button>.
 *
 * The visual styles are the HTML/CSS layer in `split-button.css`. The part selectors below are
 * host-only: plain HTML styles native buttons directly, while this component composes <kpzi-button>
 * and must reach their inner native buttons through the public `button` part.
 */
import splitButtonLayerStyles from './split-button.css?inline';
import { BUTTON_SIZES, BUTTON_VARIANTS } from '../button/kpzi-button.css';

export const SPLIT_BUTTON_VARIANTS = BUTTON_VARIANTS;
export const SPLIT_BUTTON_SIZES = BUTTON_SIZES;

/** The HTML/CSS layer, adopted first. */
export const splitButtonStyles: string = splitButtonLayerStyles;

/** Component-only rules, adopted after the layer. */
export const splitButtonHostStyles = `
:host {
  display: inline-block;
  max-inline-size: 100%;
  vertical-align: middle;
}

:host([hidden]) {
  display: none;
}

:host .kpzi-split-button__primary::part(button) {
  border-start-end-radius: 0;
  border-end-end-radius: 0;
}

:host .kpzi-split-button__menu::part(button) {
  padding-inline: var(--kpzi-split-button-menu-padding-inline);
  border-start-start-radius: 0;
  border-end-start-radius: 0;
}
`;
