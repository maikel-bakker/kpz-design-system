import type { KpzJsxAttributes } from '../../core/react';
import type { KpzButton, buttonProps } from './kpz-button';

/**
 * Attribute-level JSX typing for using `<kpz-button>` directly in TSX (stories, apps without the
 * adapter). Derived from `buttonProps`: attribute names are kebab-case (`full-width`, `loading-label`).
 */
export type KpzButtonJsxAttributes = KpzJsxAttributes<KpzButton, typeof buttonProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpz-button': KpzButtonJsxAttributes;
    }
  }
}
