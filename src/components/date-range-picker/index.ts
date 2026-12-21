import { defineElement } from '../../core';
import { KpziDateRangePicker } from './kpzi-date-range-picker';

export { KpziDateRangePicker } from './kpzi-date-range-picker';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-date-range-picker>` JSX typings.
export type { KpziDateRangePickerJsxAttributes } from './jsx';

export const KPZI_DATE_RANGE_PICKER_TAG = 'kpzi-date-range-picker';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_DATE_RANGE_PICKER_TAG, KpziDateRangePicker);
