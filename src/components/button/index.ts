import { defineElement } from '../../core';
import { KpzButton } from './kpz-button';

export {
  KpzButton,
  KPZ_BUTTON_DEFAULT_LOADING_LABEL,
  KPZ_BUTTON_DEFAULT_SIZE,
  KPZ_BUTTON_DEFAULT_TYPE,
  KPZ_BUTTON_DEFAULT_VARIANT,
} from './kpz-button';
export type { KpzButtonSize, KpzButtonType, KpzButtonVariant } from './kpz-button';

export const KPZ_BUTTON_TAG = 'kpz-button';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZ_BUTTON_TAG, KpzButton);
