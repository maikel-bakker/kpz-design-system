import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { navigationProps } from './kpzi-navigation';
import { navigationItemProps } from './kpzi-navigation-item';
import type { KpziNavigation as KpziNavigationElement } from './kpzi-navigation';
import type { KpziNavigationItem as KpziNavigationItemElement } from './kpzi-navigation-item';

/** Props of the React adapter: derived from `navigationProps`, plus standard HTML attributes and events. */
export type KpziNavigationProps = KpziReactProps<KpziNavigationElement, typeof navigationProps>;

/** Thin React adapter for `<kpzi-navigation>`. All behaviour lives in the Web Component. */
export const KpziNavigation = createReactAdapter<KpziNavigationElement, typeof navigationProps>(
  'kpzi-navigation',
  navigationProps,
  'KpziNavigation',
);

export type KpziNavigationItemProps = KpziReactProps<
  KpziNavigationItemElement,
  typeof navigationItemProps
>;
export const KpziNavigationItem = createReactAdapter<
  KpziNavigationItemElement,
  typeof navigationItemProps
>('kpzi-navigation-item', navigationItemProps, 'KpziNavigationItem');

// Re-exported so the declaration output keeps the import that loads the `<kpzi-navigation>` JSX typings.
export type { KpziNavigationJsxAttributes, KpziNavigationItemJsxAttributes } from './jsx';
