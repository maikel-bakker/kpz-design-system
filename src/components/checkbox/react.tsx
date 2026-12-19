import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { checkboxProps } from './kpzi-checkbox';
import type { KpziCheckbox as KpziCheckboxElement } from './kpzi-checkbox';

/**
 * Props of the React adapter: derived from `checkboxProps`, plus standard HTML attributes and
 * events. `aria-label` is left out because the host does not forward it; use `label`.
 *
 * `checked` and `indeterminate` map to reflecting attributes, so `checked={state}` keeps the box
 * in sync with React state. Listen with `onChange` (React attaches it to the host, which
 * re-dispatches the native `change`) and read `event.currentTarget.checked`.
 */
export type KpziCheckboxProps = Omit<
  KpziReactProps<KpziCheckboxElement, typeof checkboxProps>,
  'aria-label'
>;

/** Thin React adapter for `<kpzi-checkbox>`. All behaviour lives in the Web Component. */
export const KpziCheckbox = createReactAdapter<
  KpziCheckboxElement,
  typeof checkboxProps,
  'aria-label'
>('kpzi-checkbox', checkboxProps, 'KpziCheckbox');

// Re-exported so the declaration output keeps the import that loads the `<kpzi-checkbox>` JSX typings.
export type { KpziCheckboxJsxAttributes } from './jsx';
