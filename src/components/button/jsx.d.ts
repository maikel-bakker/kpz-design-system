import type { KpziJsxAttributes } from '../../core/react';
import type { KpziButton, buttonProps } from './kpzi-button';

/**
 * Attribute-level JSX typing for using `<kpzi-button>` directly in TSX (stories, apps without the
 * adapter). Derived from `buttonProps`: attribute names are kebab-case (`full-width`, `loading-label`).
 */
export type KpziButtonJsxAttributes = KpziJsxAttributes<KpziButton, typeof buttonProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-button': KpziButtonJsxAttributes;
    }
  }
}
