import chipLayerStyles from './chip.css?inline';

export const CHIP_TYPES = ['assist', 'filter', 'input'] as const;
export const CHIP_SELECTIONS = ['none', 'single', 'multiple'] as const;
export const chipStyles = chipLayerStyles;
export const chipHostStyles = `
/* The remove button is a sibling of the chip button, centred on it. */
:host { display: inline-flex; align-items: center; max-inline-size: 100%; }
:host([hidden]) { display: none; }
`;
export const chipSetHostStyles = `
:host { display: block; max-inline-size: 100%; }
:host([hidden]) { display: none; }
`;
