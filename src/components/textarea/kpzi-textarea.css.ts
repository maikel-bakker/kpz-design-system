/**
 * Shadow styles for <kpzi-textarea>.
 *
 * The visual styles are the HTML/CSS layer in `textarea.css`, shared unchanged with plain-HTML
 * users. This file adds only what needs shadow DOM: the host display rules.
 */
import textareaLayerStyles from './textarea.css?inline';

/** The `resize` values `<kpzi-textarea>` supports. `none` is the `.kpzi-textarea--resize-none` modifier. */
export const TEXTAREA_RESIZE = ['vertical', 'none'] as const;

/** The HTML/CSS layer, adopted first. */
export const textareaStyles: string = textareaLayerStyles;

/** Component-only rules, adopted after the layer. */
export const textareaHostStyles = `
:host {
  display: block;
  max-width: 100%;
}

:host([hidden]) {
  display: none;
}
`;
