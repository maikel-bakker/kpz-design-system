import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { topAppBarProps } from './kpzi-top-app-bar';
import type { KpziTopAppBar as KpziTopAppBarElement } from './kpzi-top-app-bar';

/** Props of the React adapter: derived from `topAppBarProps`, plus standard HTML attributes and events. */
export type KpziTopAppBarProps = KpziReactProps<KpziTopAppBarElement, typeof topAppBarProps>;

/** Thin React adapter for `<kpzi-top-app-bar>`. All behaviour lives in the Web Component. */
export const KpziTopAppBar = createReactAdapter<KpziTopAppBarElement, typeof topAppBarProps>(
  'kpzi-top-app-bar',
  topAppBarProps,
  'KpziTopAppBar',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-top-app-bar>` JSX typings.
export type { KpziTopAppBarJsxAttributes } from './jsx';
