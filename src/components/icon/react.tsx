import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { iconProps } from './kpzi-icon';
import type { KpziIcon as KpziIconElement } from './kpzi-icon';

/** Props of the React adapter: derived from `iconProps`, plus standard HTML attributes and events. */
export type KpziIconProps = KpziReactProps<KpziIconElement, typeof iconProps>;

/** Thin React adapter for `<kpzi-icon>`. All behaviour lives in the Web Component. */
export const KpziIcon = createReactAdapter<KpziIconElement, typeof iconProps>(
  'kpzi-icon',
  iconProps,
  'KpziIcon',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-icon>` JSX typings.
export type { KpziIconJsxAttributes } from './jsx';
