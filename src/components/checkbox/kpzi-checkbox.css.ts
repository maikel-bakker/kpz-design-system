/**
 * Shadow styles for <kpzi-checkbox>.
 *
 * The visual styles are the HTML/CSS layer in `checkbox.css`, shared unchanged with plain-HTML
 * users. This file adds only what needs shadow DOM: the host display rules.
 */
import checkboxLayerStyles from './checkbox.css?inline';

/** The HTML/CSS layer, adopted first. */
export const checkboxStyles: string = checkboxLayerStyles;

/** Component-only rules, adopted after the layer. */
export const checkboxHostStyles = `
:host {
  display: block;
  max-width: 100%;
}

:host([hidden]) {
  display: none;
}
`;
