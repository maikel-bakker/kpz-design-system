import './index';
import { createReactAdapter } from '../../core/react';
import type { KpzReactProps } from '../../core/react';
import { buttonProps } from './kpz-button';
import type { KpzButton as KpzButtonElement } from './kpz-button';
import type {} from './jsx';

/**
 * Props of the React adapter: derived from `buttonProps`, plus standard HTML attributes and events.
 * `aria-label` is left out because the host does not forward it; use `label`.
 */
export type KpzButtonProps = Omit<KpzReactProps<KpzButtonElement, typeof buttonProps>, 'aria-label'>;

/**
 * Thin React adapter for `<kpz-button>`. All behaviour lives in the Web Component; this only
 * maps camelCase props to attributes and forwards the ref to the host element.
 */
export const KpzButton = createReactAdapter<KpzButtonElement, typeof buttonProps, 'aria-label'>(
  'kpz-button',
  buttonProps,
  'KpzButton',
);
