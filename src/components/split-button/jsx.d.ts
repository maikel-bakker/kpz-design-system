import type { KpziJsxAttributes } from '../../core/react';
import type { KpziSplitButton, splitButtonProps } from './kpzi-split-button';

/** Attribute-level JSX typing; `label` is required so the primary native button has a name. */
export type KpziSplitButtonJsxAttributes = Omit<
  KpziJsxAttributes<KpziSplitButton, typeof splitButtonProps>,
  'label'
> & {
  label: string;
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-split-button': KpziSplitButtonJsxAttributes;
    }
  }
}
