/**
 * Shadow styles for <kpzi-icon>.
 *
 * The visual styles are the HTML/CSS layer in `icon.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM: the host's display. `inline-flex` sizes the host to
 * the inner `<svg>` and drops the descender gap an inline box would add below it; `flex-shrink: 0`
 * keeps the icon from being squeezed inside flex rows (buttons, list items).
 */
import iconLayerStyles from './icon.css?inline';

/** Icon sizes. Each value is a `.kpzi-icon--<value>` modifier in icon.css and an `--kpzi-icon-size-*` token. */
export const ICON_SIZES = ['md', 'sm', 'lg'] as const;

/** The HTML/CSS layer, adopted first. */
export const iconStyles: string = iconLayerStyles;

/** Component-only rules, adopted after the layer. */
export const iconHostStyles = `
:host {
  display: inline-flex;
  flex-shrink: 0;
  vertical-align: middle;
}

:host([hidden]) {
  display: none;
}
`;
