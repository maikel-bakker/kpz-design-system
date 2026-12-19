import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { radioProps } from './kpzi-radio';
import type { KpziRadio as KpziRadioElement } from './kpzi-radio';
import { radioGroupProps } from './kpzi-radio-group';
import type { KpziRadioGroup as KpziRadioGroupElement } from './kpzi-radio-group';

/**
 * Props of the group adapter: derived from `radioGroupProps`, plus standard HTML attributes and
 * events. `aria-label` is left out because the host does not forward it; use `label`.
 *
 * `value` maps to a reflecting attribute, so `value={state}` keeps the selection in sync with
 * React state. Listen with `onChange` (React attaches it to the host, which fires `change` when
 * the user selects a radio) and read `event.currentTarget.value`.
 */
export type KpziRadioGroupProps = Omit<
  KpziReactProps<KpziRadioGroupElement, typeof radioGroupProps>,
  'aria-label'
>;

/** Props of the radio adapter: derived from `radioProps`, plus standard HTML attributes. */
export type KpziRadioProps = Omit<
  KpziReactProps<KpziRadioElement, typeof radioProps>,
  'aria-label'
>;

/** Thin React adapter for `<kpzi-radio-group>`. All behaviour lives in the Web Component. */
export const KpziRadioGroup = createReactAdapter<
  KpziRadioGroupElement,
  typeof radioGroupProps,
  'aria-label'
>('kpzi-radio-group', radioGroupProps, 'KpziRadioGroup');

/** Thin React adapter for `<kpzi-radio>`. Use it inside `KpziRadioGroup`. */
export const KpziRadio = createReactAdapter<KpziRadioElement, typeof radioProps, 'aria-label'>(
  'kpzi-radio',
  radioProps,
  'KpziRadio',
);

// Re-exported so the declaration output keeps the import that loads the JSX typings.
export type { KpziRadioGroupJsxAttributes, KpziRadioJsxAttributes } from './jsx';
