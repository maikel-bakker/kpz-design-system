import { defineElement } from '../../core';
import { KpziButton } from './kpzi-button';

export {
  KpziButton,
  KPZI_BUTTON_DEFAULT_LOADING_LABEL,
  KPZI_BUTTON_DEFAULT_SIZE,
  KPZI_BUTTON_DEFAULT_TYPE,
  KPZI_BUTTON_DEFAULT_VARIANT,
} from './kpzi-button';
export type { KpziButtonSize, KpziButtonType, KpziButtonVariant } from './kpzi-button';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-button>` JSX typings.
export type { KpziButtonJsxAttributes } from './jsx';

export const KPZI_BUTTON_TAG = 'kpzi-button';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_BUTTON_TAG, KpziButton);
