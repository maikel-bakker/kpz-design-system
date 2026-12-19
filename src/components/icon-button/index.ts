import { defineElement } from '../../core';
import { KpziIconButton } from './kpzi-icon-button';

export {
  KpziIconButton,
  KPZI_ICON_BUTTON_DEFAULT_TYPE,
  KPZI_ICON_BUTTON_DEFAULT_VARIANT,
} from './kpzi-icon-button';
export type { KpziIconButtonType, KpziIconButtonVariant } from './kpzi-icon-button';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-icon-button>` JSX typings.
export type { KpziIconButtonJsxAttributes } from './jsx';

export const KPZI_ICON_BUTTON_TAG = 'kpzi-icon-button';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_ICON_BUTTON_TAG, KpziIconButton);
