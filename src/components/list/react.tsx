import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { listProps } from './kpzi-list';
import type { KpziList as KpziListElement } from './kpzi-list';

/** Props of the React adapter: derived from `listProps`, plus standard HTML attributes and events. */
export type KpziListProps = KpziReactProps<KpziListElement, typeof listProps>;

/** Thin React adapter for `<kpzi-list>`. All behaviour lives in the Web Component. */
export const KpziList = createReactAdapter<KpziListElement, typeof listProps>(
  'kpzi-list',
  listProps,
  'KpziList',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-list>` JSX typings.
export type { KpziListJsxAttributes } from './jsx';
