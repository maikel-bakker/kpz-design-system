import type { KpziJsxAttributes } from '../../core/react';
import type { KpziPopover, popoverProps } from './kpzi-popover';

/** Attribute-level JSX typing for using `<kpzi-popover>` directly in TSX. Derived from `popoverProps`. */
export type KpziPopoverJsxAttributes = KpziJsxAttributes<KpziPopover, typeof popoverProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-popover': KpziPopoverJsxAttributes;
    }
  }
}
