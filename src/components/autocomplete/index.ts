import { defineElement } from '../../core';
import { KpziAutocomplete } from './kpzi-autocomplete';

export { KpziAutocomplete, autocompleteProps } from './kpzi-autocomplete';
export type { KpziAutocompleteOption } from './kpzi-autocomplete';
// Re-exported so the declaration output keeps the import that loads the `<kpzi-autocomplete>` JSX typings.
export type { KpziAutocompleteJsxAttributes } from './jsx';

export const KPZI_AUTOCOMPLETE_TAG = 'kpzi-autocomplete';

// Idempotent registration: safe when the module is evaluated more than once (HMR, duplicate bundles).
defineElement(KPZI_AUTOCOMPLETE_TAG, KpziAutocomplete);
