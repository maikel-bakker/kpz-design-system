import type { KpziJsxAttributes } from '../../core/react';
import type { KpziTextarea, textareaProps } from './kpzi-textarea';

/** Attribute-level JSX typing for using `<kpzi-textarea>` directly in TSX. Derived from `textareaProps`. */
export type KpziTextareaJsxAttributes = KpziJsxAttributes<KpziTextarea, typeof textareaProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-textarea': KpziTextareaJsxAttributes;
    }
  }
}
