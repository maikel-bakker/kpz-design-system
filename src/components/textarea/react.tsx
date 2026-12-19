import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { textareaProps } from './kpzi-textarea';
import type { KpziTextarea as KpziTextareaElement } from './kpzi-textarea';

/**
 * Props of the React adapter: derived from `textareaProps`, plus standard HTML attributes and
 * events. `aria-label` is left out because the host does not forward it; use `label`.
 *
 * Controlled use works: pass `value` from state and update it in `onInput` (every edit) or
 * `onChange` (on commit), reading `event.currentTarget.value`. React 19 sets `value` as the live
 * property; React 18 sets the attribute, which sets the value too.
 */
export type KpziTextareaProps = Omit<
  KpziReactProps<KpziTextareaElement, typeof textareaProps>,
  'aria-label'
>;

/** Thin React adapter for `<kpzi-textarea>`. All behaviour lives in the Web Component. */
export const KpziTextarea = createReactAdapter<
  KpziTextareaElement,
  typeof textareaProps,
  'aria-label'
>('kpzi-textarea', textareaProps, 'KpziTextarea');

// Re-exported so the declaration output keeps the import that loads the `<kpzi-textarea>` JSX typings.
export type { KpziTextareaJsxAttributes } from './jsx';
