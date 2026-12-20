import './index';
import { createReactAdapter } from '../../core/react';
import type { KpziReactProps } from '../../core/react';
import { tabPanelProps } from './kpzi-tab-panel';
import type { KpziTabPanel as KpziTabPanelElement } from './kpzi-tab-panel';
import { tabProps } from './kpzi-tab';
import type { KpziTab as KpziTabElement } from './kpzi-tab';
import { tabsProps } from './kpzi-tabs';
import type { KpziTabs as KpziTabsElement } from './kpzi-tabs';

export type KpziTabsProps = KpziReactProps<KpziTabsElement, typeof tabsProps>;
export type KpziTabProps = KpziReactProps<KpziTabElement, typeof tabProps>;
export type KpziTabPanelProps = KpziReactProps<KpziTabPanelElement, typeof tabPanelProps>;
export const KpziTabs = createReactAdapter<KpziTabsElement, typeof tabsProps>(
  'kpzi-tabs',
  tabsProps,
  'KpziTabs',
);
export const KpziTab = createReactAdapter<KpziTabElement, typeof tabProps>(
  'kpzi-tab',
  tabProps,
  'KpziTab',
);
export const KpziTabPanel = createReactAdapter<KpziTabPanelElement, typeof tabPanelProps>(
  'kpzi-tab-panel',
  tabPanelProps,
  'KpziTabPanel',
);
export type { KpziTabJsxAttributes, KpziTabPanelJsxAttributes, KpziTabsJsxAttributes } from './jsx';
