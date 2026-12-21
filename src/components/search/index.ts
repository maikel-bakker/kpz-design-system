import { defineElement } from '../../core';
import { KpziSearch } from './kpzi-search';

export { KpziSearch, KPZI_SEARCH_DEFAULT_VARIANT } from './kpzi-search';
export type { KpziSearchSuggestion, KpziSearchVariant } from './kpzi-search';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-search>` JSX typings.
export type { KpziSearchJsxAttributes } from './jsx';

export const KPZI_SEARCH_TAG = 'kpzi-search';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_SEARCH_TAG, KpziSearch);
