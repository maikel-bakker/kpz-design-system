import { defineElement } from '../../core';
import { KpziTooltip } from './kpzi-tooltip';

export { KpziTooltip, KPZI_TOOLTIP_DEFAULT_VARIANT } from './kpzi-tooltip';
export type { KpziTooltipVariant } from './kpzi-tooltip';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-tooltip>` JSX typings.
export type { KpziTooltipJsxAttributes } from './jsx';

export const KPZI_TOOLTIP_TAG = 'kpzi-tooltip';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_TOOLTIP_TAG, KpziTooltip);
