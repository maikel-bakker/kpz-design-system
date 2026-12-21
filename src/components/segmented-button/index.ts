import { defineElement } from '../../core';
import { KpziSegmentedButton } from './kpzi-segmented-button';
import { KpziSegment } from './kpzi-segment';

export { KpziSegmentedButton } from './kpzi-segmented-button';
export { KpziSegment } from './kpzi-segment';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-segmented-button>` JSX typings.
export type { KpziSegmentedButtonJsxAttributes } from './jsx';
export type { KpziSegmentJsxAttributes } from './jsx';

export const KPZI_SEGMENTED_BUTTON_TAG = 'kpzi-segmented-button';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_SEGMENTED_BUTTON_TAG, KpziSegmentedButton);
defineElement('kpzi-segment', KpziSegment);
