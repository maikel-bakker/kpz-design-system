/**
 * Shadow styles for <kpzi-select>.
 *
 * The visual styles are the HTML/CSS layer in `select.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM: the host display rules.
 */
import selectLayerStyles from './select.css?inline';

/** The HTML/CSS layer, adopted first. */
export const selectStyles: string = selectLayerStyles;

/** Component-only rules, adopted after the layer. */
export const selectHostStyles = `
:host {
  display: block;
  max-width: 100%;
}

:host([hidden]) {
  display: none;
}
`;
