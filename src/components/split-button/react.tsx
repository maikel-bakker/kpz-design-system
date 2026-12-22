import './index';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { splitButtonProps } from './kpzi-split-button';
import type { KpziSplitButton as KpziSplitButtonElement } from './kpzi-split-button';

/** Props of the React adapter; `label` is required because the primary button needs a name. */
export type KpziSplitButtonProps = Omit<
  KpziReactProps<KpziSplitButtonElement, typeof splitButtonProps>,
  'label'
> & {
  label: string;
};

/** Thin React adapter for `<kpzi-split-button>`. All behaviour lives in the Web Component. */
export const KpziSplitButton = createReactAdapter<KpziSplitButtonElement, typeof splitButtonProps>(
  'kpzi-split-button',
  splitButtonProps,
  'KpziSplitButton',
) as ForwardRefExoticComponent<KpziSplitButtonProps & RefAttributes<KpziSplitButtonElement>>;

// Re-exported so the declaration output keeps the import that loads the `<kpzi-split-button>` JSX typings.
export type { KpziSplitButtonJsxAttributes } from './jsx';
