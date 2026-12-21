import type { KpziJsxAttributes } from '../../core/react';
import type { KpziDatePicker, datePickerProps } from './kpzi-date-picker';

/** Attribute-level JSX typing for using `<kpzi-date-picker>` directly in TSX. Derived from `datePickerProps`. */
export type KpziDatePickerJsxAttributes = KpziJsxAttributes<
  KpziDatePicker,
  typeof datePickerProps
> & {
  /** Returns `true` for an ISO date that cannot be chosen. React 19 sets it as a property. */
  isDateDisabled?: KpziDatePicker['isDateDisabled'];
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-date-picker': KpziDatePickerJsxAttributes;
    }
  }
}
