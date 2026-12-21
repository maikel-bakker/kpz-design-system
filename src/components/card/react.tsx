import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { cardProps } from './kpzi-card';
import type { KpziCard as KpziCardElement } from './kpzi-card';

/** Props of the React adapter: derived from `cardProps`, plus standard HTML attributes and events. */
export type KpziCardProps = KpziReactProps<KpziCardElement, typeof cardProps>;

/** Thin React adapter for `<kpzi-card>`. All behaviour lives in the Web Component. */
export const KpziCard = createReactAdapter<KpziCardElement, typeof cardProps>(
  'kpzi-card',
  cardProps,
  'KpziCard',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-card>` JSX typings.
export type { KpziCardJsxAttributes } from './jsx';
