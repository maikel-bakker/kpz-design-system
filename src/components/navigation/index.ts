import { defineElement } from '../../core';
import { KpziNavigation, KpziNavigationItem } from './kpzi-navigation';

export {
  KpziNavigation,
  KpziNavigationItem,
  KPZI_NAVIGATION_DEFAULT_LAYOUT,
  navigationProps,
  navigationItemProps,
} from './kpzi-navigation';
export type { KpziNavigationLayout } from './kpzi-navigation';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-navigation>` JSX typings.
export type { KpziNavigationJsxAttributes } from './jsx';

export const KPZI_NAVIGATION_TAG = 'kpzi-navigation';
export const KPZI_NAVIGATION_ITEM_TAG = 'kpzi-navigation-item';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_NAVIGATION_TAG, KpziNavigation);
defineElement(KPZI_NAVIGATION_ITEM_TAG, KpziNavigationItem);
