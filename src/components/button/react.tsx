import './index';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { buttonProps } from './kpzi-button';
import type { KpziButton as KpziButtonElement } from './kpzi-button';

/**
 * Props of the React adapter: derived from `buttonProps`, plus standard HTML attributes and events.
 * `aria-label` is left out because the host does not forward it; use `label`.
 */
export type KpziButtonProps = Omit<
  KpziReactProps<KpziButtonElement, typeof buttonProps>,
  'aria-label'
> & {
  /**
   * The id of the form this button belongs to, when it is not inside that form (for example a
   * button in a dialog's `actions` slot). Passed through to the host, whose `form` setter writes
   * the attribute.
   */
  form?: string;
};

/**
 * Thin React adapter for `<kpzi-button>`. All behaviour lives in the Web Component; this only
 * maps camelCase props to attributes and forwards the ref to the host element. `form` is not a
 * schema prop, so it passes through unchanged; the cast only adds it to the props type.
 */
export const KpziButton = createReactAdapter<KpziButtonElement, typeof buttonProps, 'aria-label'>(
  'kpzi-button',
  buttonProps,
  'KpziButton',
) as ForwardRefExoticComponent<KpziButtonProps & RefAttributes<KpziButtonElement>>;

// Re-exported so the declaration output keeps the import that loads the `<kpzi-button>` JSX typings.
export type { KpziButtonJsxAttributes } from './jsx';
