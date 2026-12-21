import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { listItemProps } from './kpzi-list-item';
import type { KpziListItem as KpziListItemElement } from './kpzi-list-item';

/** Props of the React adapter: derived from `listItemProps`, plus standard HTML attributes and events. */
export type KpziListItemProps = KpziReactProps<KpziListItemElement, typeof listItemProps>;

/** Thin React adapter for `<kpzi-list-item>`. All behaviour lives in the Web Component. */
export const KpziListItem = createReactAdapter<KpziListItemElement, typeof listItemProps>(
  'kpzi-list-item',
  listItemProps,
  'KpziListItem',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-list-item>` JSX typings.
export type { KpziListItemJsxAttributes } from './jsx';
