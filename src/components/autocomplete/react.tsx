import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { autocompleteProps } from './kpzi-autocomplete';
import type {
  KpziAutocomplete as KpziAutocompleteElement,
  KpziAutocompleteOption,
} from './kpzi-autocomplete';

/** Props of the React adapter, including app-supplied (already filtered) options. */
export type KpziAutocompleteProps = KpziReactProps<
  KpziAutocompleteElement,
  typeof autocompleteProps
> & {
  options?: readonly KpziAutocompleteOption[] | null;
};

/** Thin React adapter for `<kpzi-autocomplete>`. All behavior lives in the Web Component. */
export const KpziAutocomplete = createReactAdapter<
  KpziAutocompleteElement,
  typeof autocompleteProps
>('kpzi-autocomplete', autocompleteProps, 'KpziAutocomplete') as ForwardRefExoticComponent<
  KpziAutocompleteProps & RefAttributes<KpziAutocompleteElement>
>;

// Re-exported so the declaration output keeps the import that loads the JSX typings.
export type { KpziAutocompleteJsxAttributes } from './jsx';
