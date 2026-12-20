import { defineElement } from '../../core';
import { KpziTab } from './kpzi-tab';
import { KpziTabPanel } from './kpzi-tab-panel';
import { KpziTabs } from './kpzi-tabs';

export { KpziTab, tabProps } from './kpzi-tab';
export { KpziTabPanel, tabPanelProps } from './kpzi-tab-panel';
export { KpziTabs, KPZI_TABS_DEFAULT_VARIANT, tabsProps } from './kpzi-tabs';
export type { KpziTabsActivation, KpziTabsVariant } from './kpzi-tabs';
export type { KpziTabJsxAttributes, KpziTabPanelJsxAttributes, KpziTabsJsxAttributes } from './jsx';

export const KPZI_TABS_TAG = 'kpzi-tabs';
export const KPZI_TAB_TAG = 'kpzi-tab';
export const KPZI_TAB_PANEL_TAG = 'kpzi-tab-panel';
defineElement(KPZI_TABS_TAG, KpziTabs);
defineElement(KPZI_TAB_TAG, KpziTab);
defineElement(KPZI_TAB_PANEL_TAG, KpziTabPanel);
