import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { sheetProps } from './kpzi-sheet';
import type { KpziSheet as KpziSheetElement } from './kpzi-sheet';

/** Props of the React adapter: derived from `sheetProps`, plus standard HTML attributes and events. */
export type KpziSheetProps = KpziReactProps<KpziSheetElement, typeof sheetProps>;

/** Thin React adapter for `<kpzi-sheet>`. All behaviour lives in the Web Component. */
export const KpziSheet = createReactAdapter<KpziSheetElement, typeof sheetProps>(
  'kpzi-sheet',
  sheetProps,
  'KpziSheet',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-sheet>` JSX typings.
export type { KpziSheetJsxAttributes } from './jsx';
