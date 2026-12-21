import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { segmentedButtonProps } from './kpzi-segmented-button';
import type { KpziSegmentedButton as KpziSegmentedButtonElement } from './kpzi-segmented-button';

/** Props of the React adapter: derived from `segmentedButtonProps`, plus standard HTML attributes and events. */
export type KpziSegmentedButtonProps = KpziReactProps<
  KpziSegmentedButtonElement,
  typeof segmentedButtonProps
>;

/** Thin React adapter for `<kpzi-segmented-button>`. All behaviour lives in the Web Component. */
export const KpziSegmentedButton = createReactAdapter<
  KpziSegmentedButtonElement,
  typeof segmentedButtonProps
>('kpzi-segmented-button', segmentedButtonProps, 'KpziSegmentedButton');

// Re-exported so the declaration output keeps the import that loads the `<kpzi-segmented-button>` JSX typings.
export type { KpziSegmentedButtonJsxAttributes } from './jsx';
