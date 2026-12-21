import { defineElement } from '../../core';
import { KpziBadge } from './kpzi-badge';

export { KpziBadge, KPZI_BADGE_DEFAULT_VARIANT } from './kpzi-badge';
export type { KpziBadgeVariant } from './kpzi-badge';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-badge>` JSX typings.
export type { KpziBadgeJsxAttributes } from './jsx';

export const KPZI_BADGE_TAG = 'kpzi-badge';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_BADGE_TAG, KpziBadge);
