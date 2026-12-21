import './index';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { datePickerProps } from './kpzi-date-picker';
import type { KpziDatePicker as KpziDatePickerElement } from './kpzi-date-picker';

/** Props of the React adapter: derived from `datePickerProps`, plus standard HTML attributes and events. */
export type KpziDatePickerProps = KpziReactProps<KpziDatePickerElement, typeof datePickerProps> & {
  /** Returns `true` for an ISO date that cannot be chosen. Set as a property (React 19). */
  isDateDisabled?: KpziDatePickerElement['isDateDisabled'];
};

/** Thin React adapter for `<kpzi-date-picker>`. All behaviour lives in the Web Component. */
export const KpziDatePicker = createReactAdapter<KpziDatePickerElement, typeof datePickerProps>(
  'kpzi-date-picker',
  datePickerProps,
  'KpziDatePicker',
) as ForwardRefExoticComponent<KpziDatePickerProps & RefAttributes<KpziDatePickerElement>>;

// Re-exported so the declaration output keeps the import that loads the `<kpzi-date-picker>` JSX typings.
export type { KpziDatePickerJsxAttributes } from './jsx';
