/**
 * Shadow styles for <kpzi-date-picker>.
 *
 * The visual styles are the HTML/CSS layer in `date-picker.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import datePickerLayerStyles from './date-picker.css?inline';

// TODO: the real variants. Each value is a `.kpzi-date-picker--<value>` modifier in date-picker.css.
export const DATE_PICKER_VARIANTS = ['default'] as const;

/** The HTML/CSS layer, adopted first. */
export const datePickerStyles: string = datePickerLayerStyles;

/** Component-only rules, adopted after the layer. */
export const datePickerHostStyles = `
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}
`;
