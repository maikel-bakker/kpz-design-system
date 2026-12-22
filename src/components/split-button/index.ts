import { defineElement } from '../../core';
import { KpziSplitButton } from './kpzi-split-button';

export {
  KpziSplitButton,
  KPZI_SPLIT_BUTTON_DEFAULT_SIZE,
  KPZI_SPLIT_BUTTON_DEFAULT_VARIANT,
} from './kpzi-split-button';
export type { KpziSplitButtonSize, KpziSplitButtonVariant } from './kpzi-split-button';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-split-button>` JSX typings.
export type { KpziSplitButtonJsxAttributes } from './jsx';

export const KPZI_SPLIT_BUTTON_TAG = 'kpzi-split-button';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_SPLIT_BUTTON_TAG, KpziSplitButton);
