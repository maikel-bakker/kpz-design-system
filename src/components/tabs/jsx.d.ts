import type { KpziJsxAttributes } from '../../core/react';
import type { KpziTab, tabProps } from './kpzi-tab';
import type { KpziTabPanel, tabPanelProps } from './kpzi-tab-panel';
import type { KpziTabs, tabsProps } from './kpzi-tabs';

export type KpziTabJsxAttributes = KpziJsxAttributes<KpziTab, typeof tabProps>;
export type KpziTabPanelJsxAttributes = KpziJsxAttributes<KpziTabPanel, typeof tabPanelProps>;
export type KpziTabsJsxAttributes = KpziJsxAttributes<KpziTabs, typeof tabsProps>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'kpzi-tabs': KpziTabsJsxAttributes;
      'kpzi-tab': KpziTabJsxAttributes;
      'kpzi-tab-panel': KpziTabPanelJsxAttributes;
    }
  }
}
