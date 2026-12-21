import './index';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { dateRangePickerProps } from './kpzi-date-range-picker';
import type { KpziDateRangePicker as KpziDateRangePickerElement } from './kpzi-date-range-picker';

/** Props of the React adapter: derived from `dateRangePickerProps`, plus standard HTML attributes and events. */
export type KpziDateRangePickerProps = KpziReactProps<
  KpziDateRangePickerElement,
  typeof dateRangePickerProps
> & {
  /** Returns `true` for an ISO date that cannot be chosen. Set as a property (React 19). */
  isDateDisabled?: KpziDateRangePickerElement['isDateDisabled'];
};

/** Thin React adapter for `<kpzi-date-range-picker>`. All behaviour lives in the Web Component. */
export const KpziDateRangePicker = createReactAdapter<
  KpziDateRangePickerElement,
  typeof dateRangePickerProps
>(
  'kpzi-date-range-picker',
  dateRangePickerProps,
  'KpziDateRangePicker',
) as ForwardRefExoticComponent<
  KpziDateRangePickerProps & RefAttributes<KpziDateRangePickerElement>
>;

// Re-exported so the declaration output keeps the import that loads the `<kpzi-date-range-picker>` JSX typings.
export type { KpziDateRangePickerJsxAttributes } from './jsx';
