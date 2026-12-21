import { defineElement } from '../../core';
import { KpziNavigation } from './kpzi-navigation';
import { KpziNavigationItem } from './kpzi-navigation-item';

export { KpziNavigation, KPZI_NAVIGATION_DEFAULT_LAYOUT, navigationProps } from './kpzi-navigation';
export { KpziNavigationItem, navigationItemProps } from './kpzi-navigation-item';
export type { KpziNavigationLayout } from './kpzi-navigation';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-navigation>` JSX typings.
export type { KpziNavigationJsxAttributes } from './jsx';

export const KPZI_NAVIGATION_TAG = 'kpzi-navigation';
export const KPZI_NAVIGATION_ITEM_TAG = 'kpzi-navigation-item';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_NAVIGATION_TAG, KpziNavigation);
defineElement(KPZI_NAVIGATION_ITEM_TAG, KpziNavigationItem);
