/**
 * Shadow styles for <kpzi-radio-group> and <kpzi-radio>.
 *
 * The visual styles are the HTML/CSS layer in `radio.css`, shared unchanged with plain-HTML users
 * and adopted by both elements. This file adds only what needs shadow DOM: the host display rules.
 */
import radioLayerStyles from './radio.css?inline';

/** Group orientations. Each value is a `.kpzi-radio-group--<value>` modifier in radio.css. */
export const RADIO_GROUP_ORIENTATIONS = ['vertical', 'horizontal'] as const;

/** The HTML/CSS layer, adopted first by both elements. */
export const radioStyles: string = radioLayerStyles;

/** `<kpzi-radio>` host rules, adopted after the layer. */
export const radioHostStyles = `
:host {
  display: block;
  max-width: 100%;
}

:host([hidden]) {
  display: none;
}
`;

/** `<kpzi-radio-group>` host rules, adopted after the layer. */
export const radioGroupHostStyles = `
:host {
  display: block;
  max-width: 100%;
}

:host([hidden]) {
  display: none;
}
`;
