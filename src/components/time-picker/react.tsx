import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { timePickerProps } from './kpzi-time-picker';
import type { KpziTimePicker as KpziTimePickerElement } from './kpzi-time-picker';

/** Props of the React adapter: derived from `timePickerProps`, plus standard HTML attributes and events. */
export type KpziTimePickerProps = KpziReactProps<KpziTimePickerElement, typeof timePickerProps>;

/** Thin React adapter for `<kpzi-time-picker>`. All behaviour lives in the Web Component. */
export const KpziTimePicker = createReactAdapter<KpziTimePickerElement, typeof timePickerProps>(
  'kpzi-time-picker',
  timePickerProps,
  'KpziTimePicker',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-time-picker>` JSX typings.
export type { KpziTimePickerJsxAttributes } from './jsx';
