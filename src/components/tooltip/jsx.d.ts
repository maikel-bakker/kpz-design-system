import type { KpziJsxAttributes } from '../../core/react';
import type { KpziTooltip, tooltipProps } from './kpzi-tooltip';

/** Attribute-level JSX typing for using `<kpzi-tooltip>` directly in TSX. Derived from `tooltipProps`. */
export type KpziTooltipJsxAttributes = KpziJsxAttributes<KpziTooltip, typeof tooltipProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-tooltip': KpziTooltipJsxAttributes;
    }
  }
}
