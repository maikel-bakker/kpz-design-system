import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { snackbarProps } from './kpzi-snackbar';
import type { KpziSnackbar as KpziSnackbarElement } from './kpzi-snackbar';

/** Props of the React adapter: derived from `snackbarProps`, plus standard HTML attributes and events. */
export type KpziSnackbarProps = KpziReactProps<KpziSnackbarElement, typeof snackbarProps>;

/** Thin React adapter for `<kpzi-snackbar>`. All behaviour lives in the Web Component. */
export const KpziSnackbar = createReactAdapter<KpziSnackbarElement, typeof snackbarProps>(
  'kpzi-snackbar',
  snackbarProps,
  'KpziSnackbar',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-snackbar>` JSX typings.
export type { KpziSnackbarJsxAttributes } from './jsx';
