import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { badgeProps } from './kpzi-badge';
import type { KpziBadge as KpziBadgeElement } from './kpzi-badge';

/** Props of the React adapter: derived from `badgeProps`, plus standard HTML attributes and events. */
export type KpziBadgeProps = KpziReactProps<KpziBadgeElement, typeof badgeProps>;

/** Thin React adapter for `<kpzi-badge>`. All behaviour lives in the Web Component. */
export const KpziBadge = createReactAdapter<KpziBadgeElement, typeof badgeProps>(
  'kpzi-badge',
  badgeProps,
  'KpziBadge',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-badge>` JSX typings.
export type { KpziBadgeJsxAttributes } from './jsx';
