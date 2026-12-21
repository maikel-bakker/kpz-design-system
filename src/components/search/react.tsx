import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { searchProps } from './kpzi-search';
import type { KpziSearch as KpziSearchElement, KpziSearchSuggestion } from './kpzi-search';

/** Props of the React adapter: derived from `searchProps`, plus standard HTML attributes and events. */
export type KpziSearchProps = KpziReactProps<KpziSearchElement, typeof searchProps>;
export type { KpziSearchSuggestion };

/** Thin React adapter for `<kpzi-search>`. All behaviour lives in the Web Component. */
export const KpziSearch = createReactAdapter<KpziSearchElement, typeof searchProps>(
  'kpzi-search',
  searchProps,
  'KpziSearch',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-search>` JSX typings.
export type { KpziSearchJsxAttributes } from './jsx';
