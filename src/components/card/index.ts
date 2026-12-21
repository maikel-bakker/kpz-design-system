import { defineElement } from '../../core';
import { KpziCard } from './kpzi-card';

export { KpziCard, KPZI_CARD_DEFAULT_VARIANT } from './kpzi-card';
export type { KpziCardVariant } from './kpzi-card';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-card>` JSX typings.
export type { KpziCardJsxAttributes } from './jsx';

export const KPZI_CARD_TAG = 'kpzi-card';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_CARD_TAG, KpziCard);
