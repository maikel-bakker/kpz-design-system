/**
 * Shadow styles for <kpzi-time-picker>.
 *
 * The visual styles are the HTML/CSS layer in `time-picker.css`, shared unchanged with plain-HTML users.
 * This file adds only what needs shadow DOM or belongs to the component's behaviour (host display,
 * live regions). Write the reason next to each rule.
 */
import timePickerLayerStyles from './time-picker.css?inline';
import { buttonStyles } from '../button/kpzi-button.css';
import { dialogStyles } from '../dialog/kpzi-dialog.css';
import { iconButtonStyles } from '../icon-button/kpzi-icon-button.css';
import { textFieldStyles } from '../text-field/kpzi-text-field.css';

export const TIME_PICKER_VARIANTS = ['default'] as const;

/** The HTML/CSS layer, adopted first. */
export const timePickerStyles: string[] = [
  textFieldStyles,
  iconButtonStyles,
  buttonStyles,
  dialogStyles,
  timePickerLayerStyles,
];

/** Component-only rules, adopted after the layer. */
export const timePickerHostStyles = `
:host {
  display: block;
}

:host([hidden]) {
  display: none;
}
`;
