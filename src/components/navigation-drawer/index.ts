import { defineElement } from '../../core';
import { KpziNavigationDrawer } from './kpzi-navigation-drawer';

export {
  KpziNavigationDrawer,
  KPZI_NAVIGATION_DRAWER_DEFAULT_MODE,
} from './kpzi-navigation-drawer';
export type { KpziNavigationDrawerMode } from './kpzi-navigation-drawer';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-navigation-drawer>` JSX typings.
export type { KpziNavigationDrawerJsxAttributes } from './jsx';

export const KPZI_NAVIGATION_DRAWER_TAG = 'kpzi-navigation-drawer';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_NAVIGATION_DRAWER_TAG, KpziNavigationDrawer);
