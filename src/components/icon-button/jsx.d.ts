import type { KpziJsxAttributes } from '../../core/react';
import type { KpziIconButton, iconButtonProps } from './kpzi-icon-button';

/**
 * Attribute-level JSX typing for using `<kpzi-icon-button>` directly in TSX (stories, apps without
 * the adapter). Derived from `iconButtonProps`.
 */
export type KpziIconButtonJsxAttributes = KpziJsxAttributes<KpziIconButton, typeof iconButtonProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-icon-button': KpziIconButtonJsxAttributes;
    }
  }
}
