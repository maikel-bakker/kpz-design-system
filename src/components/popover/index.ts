import { defineElement } from '../../core';
import { KpziPopover } from './kpzi-popover';

export { KpziPopover, KPZI_POPOVER_DEFAULT_PLACEMENT } from './kpzi-popover';
export type { KpziPopoverPlacement } from './kpzi-popover';
export { POPOVER_PLACEMENTS } from './kpzi-popover.css';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-popover>` JSX typings.
export type { KpziPopoverJsxAttributes } from './jsx';

export const KPZI_POPOVER_TAG = 'kpzi-popover';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_POPOVER_TAG, KpziPopover);
