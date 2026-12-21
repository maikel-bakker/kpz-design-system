/**
 * Shadow styles for <kpzi-segmented-button>.
 *
 * The visual styles are the HTML/CSS layer in `segmented-button.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import segmentedButtonLayerStyles from './segmented-button.css?inline';

export const SEGMENTED_BUTTON_VARIANTS = ['default'] as const;

/** The HTML/CSS layer, adopted first. */
export const segmentedButtonStyles: string = segmentedButtonLayerStyles;

/** Component-only rules, adopted after the layer. */
export const segmentedButtonHostStyles = `
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}
`;
