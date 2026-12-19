import { defineElement } from '../../core';
import { KpziSwitch } from './kpzi-switch';

export {
  KpziSwitch,
  KPZI_SWITCH_DEFAULT_VALUE,
  KPZI_SWITCH_DEFAULT_LABEL_POSITION,
} from './kpzi-switch';
export type { KpziSwitchLabelPosition } from './kpzi-switch';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-switch>` JSX typings.
export type { KpziSwitchJsxAttributes } from './jsx';

export const KPZI_SWITCH_TAG = 'kpzi-switch';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_SWITCH_TAG, KpziSwitch);
