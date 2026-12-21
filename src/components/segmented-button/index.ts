import { defineElement } from '../../core';
import { KpziSegmentedButton } from './kpzi-segmented-button';
import { KpziSegment } from './kpzi-segment';
import { KPZI_SEGMENTED_BUTTON_TAG, KPZI_SEGMENT_TAG } from './segment-internals';

export { KpziSegmentedButton } from './kpzi-segmented-button';
export { KpziSegment } from './kpzi-segment';
export { KPZI_SEGMENTED_BUTTON_TAG, KPZI_SEGMENT_TAG } from './segment-internals';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-segmented-button>` JSX typings.
export type { KpziSegmentedButtonJsxAttributes } from './jsx';
export type { KpziSegmentJsxAttributes } from './jsx';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_SEGMENTED_BUTTON_TAG, KpziSegmentedButton);
defineElement(KPZI_SEGMENT_TAG, KpziSegment);
