import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { tooltipProps } from './kpzi-tooltip';
import type { KpziTooltip as KpziTooltipElement } from './kpzi-tooltip';

/** Props of the React adapter: derived from `tooltipProps`, plus standard HTML attributes and events. */
export type KpziTooltipProps = KpziReactProps<KpziTooltipElement, typeof tooltipProps>;

/** Thin React adapter for `<kpzi-tooltip>`. All behaviour lives in the Web Component. */
export const KpziTooltip = createReactAdapter<KpziTooltipElement, typeof tooltipProps>(
  'kpzi-tooltip',
  tooltipProps,
  'KpziTooltip',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-tooltip>` JSX typings.
export type { KpziTooltipJsxAttributes } from './jsx';
