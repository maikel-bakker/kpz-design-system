import sheetLayerStyles from './sheet.css?inline';
export const SHEET_SIDES = ['block-end', 'inline-end'] as const;
/** The resting heights of a bottom sheet with `detents`. */
export const SHEET_DETENTS = ['half', 'full'] as const;
export const sheetStyles = sheetLayerStyles;
export const sheetHostStyles = `:host { display: block; } :host([hidden]) { display: none; }`;
