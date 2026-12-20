import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { popoverProps } from './kpzi-popover';
import type { KpziPopover as KpziPopoverElement } from './kpzi-popover';

/** Props of the React adapter: derived from `popoverProps`, plus standard HTML attributes and events. */
export type KpziPopoverProps = KpziReactProps<KpziPopoverElement, typeof popoverProps>;

/** Thin React adapter for `<kpzi-popover>`. All behaviour lives in the Web Component. */
export const KpziPopover = createReactAdapter<KpziPopoverElement, typeof popoverProps>(
  'kpzi-popover',
  popoverProps,
  'KpziPopover',
);

// Re-exported so the declaration output keeps the import that loads the `<kpzi-popover>` JSX typings.
export type { KpziPopoverJsxAttributes } from './jsx';
