import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { progressProps } from './kpzi-progress';
import type { KpziProgress as KpziProgressElement } from './kpzi-progress';

/** Props of the React adapter: derived from `progressProps`, plus standard HTML attributes and events. */
export type KpziProgressProps = KpziReactProps<KpziProgressElement, typeof progressProps>;

/** Thin React adapter for `<kpzi-progress>`. All behaviour lives in the Web Component. */
export const KpziProgress = createReactAdapter<KpziProgressElement, typeof progressProps>(
  'kpzi-progress',
  progressProps,
  'KpziProgress',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-progress>` JSX typings.
export type { KpziProgressJsxAttributes } from './jsx';
