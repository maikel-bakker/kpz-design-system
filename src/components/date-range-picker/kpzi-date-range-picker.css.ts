/**
 * Shadow styles for <kpzi-date-range-picker>.
 *
 * The field is the text field and its buttons are icon buttons and buttons: their HTML/CSS layers
 * are adopted unchanged, before the date picker's own layer (`date-range-picker.css`), which adds the
 * calendar button and the calendar. This file adds only what needs shadow DOM.
 */
import { anchorPositioningStyles } from '../../core/anchor';
import { buttonStyles } from '../button/kpzi-button.css';
import { iconButtonStyles } from '../icon-button/kpzi-icon-button.css';
import { textFieldStyles } from '../text-field/kpzi-text-field.css';
import dateRangePickerLayerStyles from './date-range-picker.css?inline';

/** The HTML/CSS layers, adopted in this order. */
export const dateRangePickerStyles: string[] = [
  textFieldStyles,
  iconButtonStyles,
  buttonStyles,
  dateRangePickerLayerStyles,
];

/** Component-only rules, adopted after the layers: the docked calendar's anchor placement. */
export const dateRangePickerHostStyles = `
${anchorPositioningStyles}

:host {
  display: block;
}

:host([hidden]) {
  display: none;
}
`;
