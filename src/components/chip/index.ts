import { defineElement } from '../../core';
import { KpziChip } from './kpzi-chip';
import { KpziChipSet } from './kpzi-chip-set';

export { KpziChip, KPZI_CHIP_DEFAULT_TYPE, chipProps } from './kpzi-chip';
export type { KpziChipType } from './kpzi-chip';
export { KpziChipSet, KPZI_CHIP_DEFAULT_SELECTION, chipSetProps } from './kpzi-chip-set';
export type { KpziChipSelection } from './kpzi-chip-set';
export type { KpziChipJsxAttributes, KpziChipSetJsxAttributes } from './jsx';

export const KPZI_CHIP_TAG = 'kpzi-chip';
export const KPZI_CHIP_SET_TAG = 'kpzi-chip-set';
defineElement(KPZI_CHIP_TAG, KpziChip);
defineElement(KPZI_CHIP_SET_TAG, KpziChipSet);
