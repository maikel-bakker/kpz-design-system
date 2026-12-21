import type { KpziJsxAttributes } from '../../core/react';
import type { KpziDateRangePicker, dateRangePickerProps } from './kpzi-date-range-picker';

/** Attribute-level JSX typing for using `<kpzi-date-range-picker>` directly in TSX. Derived from `dateRangePickerProps`. */
export type KpziDateRangePickerJsxAttributes = KpziJsxAttributes<
  KpziDateRangePicker,
  typeof dateRangePickerProps
> & {
  /** Returns `true` for an ISO date that cannot be chosen. React 19 sets it as a property. */
  isDateDisabled?: KpziDateRangePicker['isDateDisabled'];
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-date-range-picker': KpziDateRangePickerJsxAttributes;
    }
  }
}
