/**
 * Shadow styles for <kpzi-text-field>.
 *
 * The visual styles are the HTML/CSS layer in `text-field.css`, shared unchanged with plain-HTML
 * users. This file adds only what needs shadow DOM: the host display rules.
 */
import textFieldLayerStyles from './text-field.css?inline';

/** The input types `<kpzi-text-field>` supports: the single-line text types of `<input>`. */
export const TEXT_FIELD_TYPES = [
  'text',
  'email',
  'password',
  'search',
  'tel',
  'url',
  'number',
] as const;

/** The HTML/CSS layer, adopted first. */
export const textFieldStyles: string = textFieldLayerStyles;

/** Component-only rules, adopted after the layer. */
export const textFieldHostStyles = `
:host {
  display: block;
  max-width: 100%;
}

:host([hidden]) {
  display: none;
}
`;
