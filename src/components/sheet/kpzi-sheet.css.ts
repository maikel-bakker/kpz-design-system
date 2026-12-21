import sheetLayerStyles from './sheet.css?inline';
export const SHEET_SIDES = ['block-end', 'inline-end'] as const;
export const sheetStyles = sheetLayerStyles;
export const sheetHostStyles = `:host { display: block; } :host([hidden]) { display: none; }`;
