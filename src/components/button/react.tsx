import './index';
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
>;

/**
 * Thin React adapter for `<kpzi-button>`. All behaviour lives in the Web Component; this only
 * maps camelCase props to attributes and forwards the ref to the host element.
 */
export const KpziButton = createReactAdapter<KpziButtonElement, typeof buttonProps, 'aria-label'>(
  'kpzi-button',
  buttonProps,
  'KpziButton',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-button>` JSX typings.
export type { KpziButtonJsxAttributes } from './jsx';
