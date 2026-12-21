import { defineElement } from '../../core';
import { KpziDatePicker } from './kpzi-date-picker';

export { KpziDatePicker } from './kpzi-date-picker';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-date-picker>` JSX typings.
export type { KpziDatePickerJsxAttributes } from './jsx';

export const KPZI_DATE_PICKER_TAG = 'kpzi-date-picker';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_DATE_PICKER_TAG, KpziDatePicker);
