import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { switchProps } from './kpzi-switch';
import type { KpziSwitch as KpziSwitchElement } from './kpzi-switch';

/**
 * Props of the React adapter: derived from `switchProps`, plus standard HTML attributes and
 * events. `aria-label` is left out because the host does not forward it; use `label`.
 *
 * `checked` maps to a reflecting attribute, so `checked={state}` keeps the switch in sync with
 * React state. Listen with `onChange` (React attaches it to the host, which re-dispatches the
 * native `change`) and read `event.currentTarget.checked`.
 */
export type KpziSwitchProps = Omit<
  KpziReactProps<KpziSwitchElement, typeof switchProps>,
  'aria-label'
>;

/** Thin React adapter for `<kpzi-switch>`. All behaviour lives in the Web Component. */
export const KpziSwitch = createReactAdapter<KpziSwitchElement, typeof switchProps, 'aria-label'>(
  'kpzi-switch',
  switchProps,
  'KpziSwitch',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-switch>` JSX typings.
export type { KpziSwitchJsxAttributes } from './jsx';
