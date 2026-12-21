import type { KpziJsxAttributes } from '../../core/react';
import type {
  KpziNavigation,
  KpziNavigationItem,
  navigationItemProps,
  navigationProps,
} from './kpzi-navigation';

/** Attribute-level JSX typing for using `<kpzi-navigation>` directly in TSX. Derived from `navigationProps`. */
export type KpziNavigationJsxAttributes = KpziJsxAttributes<KpziNavigation, typeof navigationProps>;
export type KpziNavigationItemJsxAttributes = KpziJsxAttributes<
  KpziNavigationItem,
  typeof navigationItemProps
>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-navigation': KpziNavigationJsxAttributes;
      'kpzi-navigation-item': KpziNavigationItemJsxAttributes;
    }
  }
}
