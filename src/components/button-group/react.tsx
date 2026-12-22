import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { buttonGroupProps } from './kpzi-button-group';
import type { KpziButtonGroup as KpziButtonGroupElement } from './kpzi-button-group';

/** Props of the React adapter: derived from `buttonGroupProps`, plus standard HTML attributes and events. */
export type KpziButtonGroupProps = KpziReactProps<KpziButtonGroupElement, typeof buttonGroupProps>;

/** Thin React adapter for `<kpzi-button-group>`. All behaviour lives in the Web Component. */
export const KpziButtonGroup = createReactAdapter<KpziButtonGroupElement, typeof buttonGroupProps>(
  'kpzi-button-group',
  buttonGroupProps,
  'KpziButtonGroup',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-button-group>` JSX typings.
export type { KpziButtonGroupJsxAttributes } from './jsx';
