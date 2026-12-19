import type { KpziJsxAttributes } from '../../core/react';
import type { KpziButton, buttonProps } from './kpzi-button';

/**
 * Attribute-level JSX typing for using `<kpzi-button>` directly in TSX (stories, apps without the
 * adapter). Derived from `buttonProps`: attribute names are kebab-case (`full-width`, `loading-label`).
 * `form` is not in the schema (its property is the form owner) but is accepted as the id of the
 * form to join, as on a native button.
 */
export type KpziButtonJsxAttributes = KpziJsxAttributes<KpziButton, typeof buttonProps> & {
  /** The id of the form this button belongs to, when it is not inside that form. */
  form?: string;
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-button': KpziButtonJsxAttributes;
    }
  }
}
