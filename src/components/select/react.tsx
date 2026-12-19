import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { selectProps } from './kpzi-select';
import type { KpziSelect as KpziSelectElement } from './kpzi-select';

/**
 * Props of the React adapter: derived from `selectProps`, plus standard HTML attributes and
 * events. `aria-label` is left out because the host does not forward it; use `label`. The options
 * are the children: `<option>` and `<optgroup>` elements.
 *
 * Controlled use works: pass `value` from state and update it in `onChange`, reading
 * `event.currentTarget.value`. React 19 sets `value` as the live property; React 18 sets the
 * attribute, which selects too.
 */
export type KpziSelectProps = Omit<
  KpziReactProps<KpziSelectElement, typeof selectProps>,
  'aria-label'
>;

/** Thin React adapter for `<kpzi-select>`. All behaviour lives in the Web Component. */
export const KpziSelect = createReactAdapter<KpziSelectElement, typeof selectProps, 'aria-label'>(
  'kpzi-select',
  selectProps,
  'KpziSelect',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-select>` JSX typings.
export type { KpziSelectJsxAttributes } from './jsx';
