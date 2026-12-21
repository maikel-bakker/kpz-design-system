import type { KpziJsxAttributes } from '../../core/react';
import type { KpziDatePicker, datePickerProps } from './kpzi-date-picker';

/** Attribute-level JSX typing for using `<kpzi-date-picker>` directly in TSX. Derived from `datePickerProps`. */
export type KpziDatePickerJsxAttributes = KpziJsxAttributes<KpziDatePicker, typeof datePickerProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-date-picker': KpziDatePickerJsxAttributes;
    }
  }
}
