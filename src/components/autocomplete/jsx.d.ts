import type { KpziJsxAttributes } from '../../core/react';
import type { KpziAutocomplete, autocompleteProps } from './kpzi-autocomplete';
import type { KpziAutocompleteOption } from './kpzi-autocomplete';
import type { HTMLAttributes, ReactNode } from 'react';

/** Attribute-level JSX typing for using `<kpzi-autocomplete>` directly in TSX. Derived from `autocompleteProps`. */
export type KpziAutocompleteJsxAttributes = KpziJsxAttributes<
  KpziAutocomplete,
  typeof autocompleteProps
> & {
  /** App-filtered option records, including async results. */
  options?: readonly KpziAutocompleteOption[] | null;
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-autocomplete': KpziAutocompleteJsxAttributes;
      'kpzi-option': HTMLAttributes<HTMLElement> & {
        value?: string;
        label?: string;
        disabled?: boolean;
        children?: ReactNode;
      };
    }
  }
}
