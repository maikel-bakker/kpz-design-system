/**
 * Shadow styles for <kpzi-switch>.
 *
 * The visual styles are the HTML/CSS layer in `switch.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM: the host display rules.
 */
import switchLayerStyles from './switch.css?inline';

/** Label positions. `start` maps to the `.kpzi-switch--label-start` modifier in switch.css. */
export const SWITCH_LABEL_POSITIONS = ['end', 'start'] as const;

/** The HTML/CSS layer, adopted first. */
export const switchStyles: string = switchLayerStyles;

/** Component-only rules, adopted after the layer. */
export const switchHostStyles = `
:host {
  display: block;
  max-width: 100%;
}

:host([hidden]) {
  display: none;
}
`;
