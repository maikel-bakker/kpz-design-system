import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { fabProps } from './kpzi-fab';
import type { KpziFab as KpziFabElement } from './kpzi-fab';

/** Props of the React adapter: derived from `fabProps`, plus standard HTML attributes and events. */
export type KpziFabProps = KpziReactProps<KpziFabElement, typeof fabProps>;

/** Thin React adapter for `<kpzi-fab>`. All behaviour lives in the Web Component. */
export const KpziFab = createReactAdapter<KpziFabElement, typeof fabProps>(
  'kpzi-fab',
  fabProps,
  'KpziFab',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-fab>` JSX typings.
export type { KpziFabJsxAttributes } from './jsx';
