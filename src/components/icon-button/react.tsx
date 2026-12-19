import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { iconButtonProps } from './kpzi-icon-button';
import type { KpziIconButton as KpziIconButtonElement } from './kpzi-icon-button';

/**
 * Props of the React adapter: derived from `iconButtonProps`, plus standard HTML attributes and
 * events (`onClick`, and `onChange` for a toggle). `aria-label` is left out because the host does
 * not forward it; use `label`.
 */
export type KpziIconButtonProps = Omit<
  KpziReactProps<KpziIconButtonElement, typeof iconButtonProps>,
  'aria-label'
>;

/**
 * Thin React adapter for `<kpzi-icon-button>`. All behaviour lives in the Web Component; this only
 * maps camelCase props to attributes and forwards the ref to the host element.
 */
export const KpziIconButton = createReactAdapter<
  KpziIconButtonElement,
  typeof iconButtonProps,
  'aria-label'
>('kpzi-icon-button', iconButtonProps, 'KpziIconButton');

// Re-exported so the declaration output keeps the import that loads the `<kpzi-icon-button>` JSX typings.
export type { KpziIconButtonJsxAttributes } from './jsx';
