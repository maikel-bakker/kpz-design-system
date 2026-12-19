import { defineElement } from '../../core';
import { KpziTextarea } from './kpzi-textarea';

export {
  KpziTextarea,
  KPZI_TEXTAREA_DEFAULT_RESIZE,
  KPZI_TEXTAREA_DEFAULT_ROWS,
} from './kpzi-textarea';
export type { KpziTextareaResize } from './kpzi-textarea';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-textarea>` JSX typings.
export type { KpziTextareaJsxAttributes } from './jsx';

export const KPZI_TEXTAREA_TAG = 'kpzi-textarea';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_TEXTAREA_TAG, KpziTextarea);
