import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { textFieldProps } from './kpzi-text-field';
import type { KpziTextField as KpziTextFieldElement } from './kpzi-text-field';

/**
 * Props of the React adapter: derived from `textFieldProps`, plus standard HTML attributes and
 * events. `aria-label` is left out because the host does not forward it; use `label`.
 *
 * Controlled use works: pass `value` from state and update it in `onInput` (every edit) or
 * `onChange` (on commit), reading `event.currentTarget.value`. React 19 sets `value` as the live
 * property; React 18 sets the attribute, which sets the value too.
 */
export type KpziTextFieldProps = Omit<
  KpziReactProps<KpziTextFieldElement, typeof textFieldProps>,
  'aria-label'
>;

/** Thin React adapter for `<kpzi-text-field>`. All behaviour lives in the Web Component. */
export const KpziTextField = createReactAdapter<
  KpziTextFieldElement,
  typeof textFieldProps,
  'aria-label'
>('kpzi-text-field', textFieldProps, 'KpziTextField');

// Re-exported so the declaration output keeps the import that loads the `<kpzi-text-field>` JSX typings.
export type { KpziTextFieldJsxAttributes } from './jsx';
