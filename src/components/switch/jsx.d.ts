import type { KpziJsxAttributes } from '../../core/react';
import type { KpziSwitch, switchProps } from './kpzi-switch';

/** Attribute-level JSX typing for using `<kpzi-switch>` directly in TSX. Derived from `switchProps`. */
export type KpziSwitchJsxAttributes = KpziJsxAttributes<KpziSwitch, typeof switchProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-switch': KpziSwitchJsxAttributes;
    }
  }
}
