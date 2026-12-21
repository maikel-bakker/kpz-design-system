import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { navigationDrawerProps } from './kpzi-navigation-drawer';
import type { KpziNavigationDrawer as KpziNavigationDrawerElement } from './kpzi-navigation-drawer';

export type KpziNavigationDrawerProps = KpziReactProps<
  KpziNavigationDrawerElement,
  typeof navigationDrawerProps
>;

/** Thin React adapter; all navigation drawer behaviour lives in the Web Component. */
export const KpziNavigationDrawer = createReactAdapter<
  KpziNavigationDrawerElement,
  typeof navigationDrawerProps
>('kpzi-navigation-drawer', navigationDrawerProps, 'KpziNavigationDrawer');

export type { KpziNavigationDrawerJsxAttributes } from './jsx';
