/**
 * Shadow styles for <kpzi-button>.
 *
 * The visual styles are the HTML/CSS layer in `button.css`, shared unchanged with plain-HTML
 * users. This file adds only what needs shadow DOM or belongs to the component's behaviour:
 * - host display rules (`:host`, `full-width`, `hidden`);
 * - the inner button filling the host, so the host controls the width;
 * - the visually hidden live region (`.status`). It uses the standard 1px sr-only clip pattern.
 *   1px is not a design value; it keeps the node in the accessibility tree.
 */
import buttonLayerStyles from './button.css?inline';

export const BUTTON_VARIANTS = ['primary', 'secondary', 'tertiary', 'danger'] as const;
export const BUTTON_SIZES = ['md', 'sm'] as const;

/** The HTML/CSS layer, adopted first. */
export const buttonStyles: string = buttonLayerStyles;

/** Component-only rules, adopted after the layer. */
export const buttonHostStyles = `
:host {
  display: inline-block;
  max-width: 100%;
  vertical-align: middle;
}

:host([full-width]) {
  display: block;
}

:host([hidden]) {
  display: none;
}

.kpzi-button {
  width: 100%;
}

/* Visually hidden live region: announced, but takes no space and never paints. */
.status {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
`;
