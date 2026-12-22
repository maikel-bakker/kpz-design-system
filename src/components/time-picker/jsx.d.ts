import type { KpziJsxAttributes } from '../../core/react';
import type { KpziTimePicker, timePickerProps } from './kpzi-time-picker';

/** Attribute-level JSX typing for using `<kpzi-time-picker>` directly in TSX. Derived from `timePickerProps`. */
export type KpziTimePickerJsxAttributes = KpziJsxAttributes<KpziTimePicker, typeof timePickerProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-time-picker': KpziTimePickerJsxAttributes;
    }
  }
}
