import { defineElement } from '../../core';
import { KpziProgress } from './kpzi-progress';

export {
  KpziProgress,
  KPZI_PROGRESS_DEFAULT_SHAPE,
  KPZI_PROGRESS_DEFAULT_SIZE,
} from './kpzi-progress';
export type { KpziProgressShape, KpziProgressSize } from './kpzi-progress';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-progress>` JSX typings.
export type { KpziProgressJsxAttributes } from './jsx';

export const KPZI_PROGRESS_TAG = 'kpzi-progress';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_PROGRESS_TAG, KpziProgress);
