import type { KpziJsxAttributes } from '../../core/react';
import type { KpziBadge, badgeProps } from './kpzi-badge';

/** Attribute-level JSX typing for using `<kpzi-badge>` directly in TSX. Derived from `badgeProps`. */
export type KpziBadgeJsxAttributes = KpziJsxAttributes<KpziBadge, typeof badgeProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-badge': KpziBadgeJsxAttributes;
    }
  }
}
