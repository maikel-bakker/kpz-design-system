import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { checkboxGroupProps } from './kpzi-checkbox-group';
import type { KpziCheckboxGroup as KpziCheckboxGroupElement } from './kpzi-checkbox-group';

/** Props of the React adapter: derived from `checkboxGroupProps`, plus standard HTML attributes and events. */
export type KpziCheckboxGroupProps = KpziReactProps<
  KpziCheckboxGroupElement,
  typeof checkboxGroupProps
>;

/** Thin React adapter for `<kpzi-checkbox-group>`. All behaviour lives in the Web Component. */
export const KpziCheckboxGroup = createReactAdapter<
  KpziCheckboxGroupElement,
  typeof checkboxGroupProps
>('kpzi-checkbox-group', checkboxGroupProps, 'KpziCheckboxGroup');

// Re-exported so the declaration output keeps the import that loads the `<kpzi-checkbox-group>` JSX typings.
export type { KpziCheckboxGroupJsxAttributes } from './jsx';
