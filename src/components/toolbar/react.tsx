import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { toolbarProps } from './kpzi-toolbar';
import type { KpziToolbar as KpziToolbarElement } from './kpzi-toolbar';

/** Props of the React adapter: derived from `toolbarProps`, plus standard HTML attributes and events. */
export type KpziToolbarProps = KpziReactProps<KpziToolbarElement, typeof toolbarProps>;

/** Thin React adapter for `<kpzi-toolbar>`. All behaviour lives in the Web Component. */
export const KpziToolbar = createReactAdapter<KpziToolbarElement, typeof toolbarProps>(
  'kpzi-toolbar',
  toolbarProps,
  'KpziToolbar',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-toolbar>` JSX typings.
export type { KpziToolbarJsxAttributes } from './jsx';
