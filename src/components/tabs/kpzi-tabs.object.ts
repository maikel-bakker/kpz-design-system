import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_TAB_TAG, KPZI_TABS_TAG } from './index';
import type { KpziTab } from './kpzi-tab';
import type { KpziTabs, KpziTabsActivation, KpziTabsVariant } from './kpzi-tabs';

export class KpziTabsObject extends KpziComponentObject<KpziTabs> {
  static readonly tag = KPZI_TABS_TAG;
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziTabsObject[] {
    return [...root.querySelectorAll<KpziTabs>(KPZI_TABS_TAG)].map(
      (host) => new KpziTabsObject(host, options.user),
    );
  }
  static get(
    root: ParentNode,
    label: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziTabsObject {
    return pickOne(
      KpziTabsObject.all(root, options),
      (o) => o.accessibleName,
      label,
      '<kpzi-tabs>',
    );
  }
  static find(
    root: ParentNode,
    label: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziTabsObject> {
    return waitForObject(() => KpziTabsObject.get(root, label, options), options.timeout);
  }
  static of(host: KpziTabs, user?: KpziUser): KpziTabsObject {
    return new KpziTabsObject(host, user);
  }
  get list(): HTMLElement {
    return this.host.shadowRoot?.querySelector<HTMLElement>('[role="tablist"]') ?? this.host;
  }
  get accessibleName(): string {
    return normaliseText(this.list.getAttribute('aria-label'));
  }
  get value(): string {
    return this.host.value;
  }
  get variant(): KpziTabsVariant {
    return this.host.variant;
  }
  get activation(): KpziTabsActivation {
    return this.host.activation;
  }
  get tabs(): KpziTabObject[] {
    return [...this.host.querySelectorAll<KpziTab>(KPZI_TAB_TAG)].map(
      (tab) => new KpziTabObject(tab, this.user),
    );
  }
  get selectedTab(): KpziTabObject | undefined {
    return this.tabs.find((tab) => tab.isSelected);
  }
  get tabStops(): KpziTabObject[] {
    return this.tabs.filter((tab) => tab.tabIndex === 0);
  }
  get panels(): HTMLElement[] {
    return [...this.host.querySelectorAll<HTMLElement>('kpzi-tab-panel')];
  }
  tab(label: string | RegExp): KpziTabObject {
    return pickOne(this.tabs, (tab) => tab.accessibleName, label, '<kpzi-tab>');
  }
}

export class KpziTabObject extends KpziComponentObject<KpziTab> {
  get button(): HTMLElement {
    return this.host;
  }
  get accessibleName(): string {
    return normaliseText(this.host.textContent);
  }
  get isSelected(): boolean {
    return this.host.getAttribute('aria-selected') === 'true';
  }
  get tabIndex(): number {
    return this.host.tabIndex;
  }
  get isDisabled(): boolean {
    return this.host.getAttribute('aria-disabled') === 'true';
  }
  /** Computed colour of the selected-tab indicator (the tab button's `::after`). */
  get indicatorColor(): string {
    return getComputedStyle(this.host.button, '::after').backgroundColor;
  }
  async click(): Promise<void> {
    await this.user.click(this.host.button);
  }
  async press(key: string): Promise<void> {
    await this.user.keyboard(`{${key}}`);
  }

  setDisabled(disabled: boolean): void {
    this.host.disabled = disabled;
  }
}
