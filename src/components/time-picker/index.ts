import { defineElement } from '../../core';
import { KpziTimePicker } from './kpzi-time-picker';

export { KpziTimePicker, KPZI_TIME_PICKER_DEFAULT_VARIANT } from './kpzi-time-picker';
export type { KpziTimePickerVariant } from './kpzi-time-picker';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-time-picker>` JSX typings.
export type { KpziTimePickerJsxAttributes } from './jsx';

export const KPZI_TIME_PICKER_TAG = 'kpzi-time-picker';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_TIME_PICKER_TAG, KpziTimePicker);
