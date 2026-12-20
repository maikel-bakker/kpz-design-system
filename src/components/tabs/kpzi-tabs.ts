import { KpziElement, bool, oneOf, str } from '../../core';
import { TABS_ACTIVATIONS, TABS_VARIANTS, tabsHostStyles, tabsStyles } from './kpzi-tabs.css';
import type { KpziTab } from './kpzi-tab';
import type { KpziTabPanel } from './kpzi-tab-panel';

export type KpziTabsVariant = (typeof TABS_VARIANTS)[number];
export type KpziTabsActivation = (typeof TABS_ACTIVATIONS)[number];
export const KPZI_TABS_DEFAULT_VARIANT: KpziTabsVariant = 'primary';

export const tabsProps = {
  /** Selected tab value. Without a value, the first enabled tab is selected. */
  value: str(),
  /** Visual treatment for top-level or nested tabs. */
  variant: oneOf(TABS_VARIANTS, 'primary'),
  /** Allows the tab list to scroll horizontally instead of sharing its width. */
  scrollable: bool(),
  /** Arrow keys select immediately by default; manual waits for Enter or Space. */
  activation: oneOf(TABS_ACTIVATIONS, 'automatic'),
  /** Accessible name for the tablist. */
  label: str(),
};

let ids = 0;
const TAB_TAG = 'kpzi-tab';
const PANEL_TAG = 'kpzi-tab-panel';
const directChildren = <T extends HTMLElement>(host: HTMLElement, tag: string): T[] =>
  [...host.children].filter((child) => child.localName === tag) as T[];
const enabled = (tab: KpziTab): boolean => !tab.disabled && !tab.hasAttribute('hidden');

/** kpzi-tabs owns a tablist, roving focus, selection and the associated tab panels. */
export class KpziTabs extends KpziElement({
  props: tabsProps,
  styles: [tabsStyles, tabsHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;
  readonly #list: HTMLDivElement;
  readonly #tabSlot: HTMLSlotElement;
  readonly #panelSlot: HTMLSlotElement;
  readonly #observer = new MutationObserver((records) => {
    if (
      records.some(
        (record) =>
          (record.type === 'childList' && record.target === this) ||
          (record.type === 'attributes' &&
            record.target instanceof HTMLElement &&
            record.target.parentElement === this &&
            (record.target.localName === TAB_TAG || record.target.localName === PANEL_TAG)),
      )
    ) {
      this.#sync();
    }
  });
  #selected = '';
  #initialised = false;

  constructor() {
    super();
    const inner = document.createElement('div');
    inner.className = 'kpzi-tabs';
    inner.setAttribute('part', 'tabs');
    const list = document.createElement('div');
    list.className = 'kpzi-tabs__list';
    list.setAttribute('part', 'list');
    list.setAttribute('role', 'tablist');
    const tabSlot = document.createElement('slot');
    tabSlot.name = 'tab';
    list.append(tabSlot);
    const panels = document.createElement('div');
    panels.className = 'kpzi-tabs__panels';
    panels.setAttribute('part', 'panels');
    const panelSlot = document.createElement('slot');
    panelSlot.name = 'panel';
    panels.append(panelSlot);
    inner.append(list, panels);
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.#list = list;
    this.#tabSlot = tabSlot;
    this.#panelSlot = panelSlot;
    this.addEventListener('kpzi-tab-activate', this.#onActivate as EventListener);
    this.addEventListener('keydown', this.#onKeydown);
    this.#tabSlot.addEventListener('slotchange', () => this.#sync());
    this.#panelSlot.addEventListener('slotchange', () => this.#sync());
    this.updateAll();
  }

  connectedCallback(): void {
    this.#updateLabel();
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['value', 'disabled', 'hidden'],
    });
    this.#sync();
  }

  disconnectedCallback(): void {
    this.#observer.disconnect();
  }

  protected override update(): void {
    this.#inner.className = `kpzi-tabs kpzi-tabs--${this.variant}${this.scrollable ? ' kpzi-tabs--scrollable' : ''}`;
    if (this.isConnected) this.#updateLabel();
    if (this.#initialised) this.#sync();
  }

  #updateLabel(): void {
    if (this.label) this.#list.setAttribute('aria-label', this.label);
    else this.#list.removeAttribute('aria-label');
  }

  #tabs(): KpziTab[] {
    return directChildren<KpziTab>(this, TAB_TAG);
  }
  #panels(): KpziTabPanel[] {
    return directChildren<KpziTabPanel>(this, PANEL_TAG);
  }

  #sync(): void {
    const tabs = this.#tabs();
    const panels = this.#panels();
    tabs.forEach((tab, index) => {
      tab.slot = 'tab';
      if (!tab.id) tab.id = `kpzi-tabs-tab-${++ids}-${index}`;
    });
    panels.forEach((panel, index) => {
      panel.slot = 'panel';
      if (!panel.id) panel.id = `kpzi-tabs-panel-${ids}-${index}`;
    });

    const requested = this.value || this.#selected;
    const selectedTab =
      tabs.find((tab) => tab.value === requested && enabled(tab)) ?? tabs.find(enabled);
    this.#selected = selectedTab?.value ?? '';
    if (selectedTab && this.value !== this.#selected) this.value = this.#selected;

    tabs.forEach((tab) => {
      const panel = panels.find((candidate) => candidate.value === tab.value);
      tab.toggleAttribute('data-scrollable', this.scrollable);
      tab.setState(tab === selectedTab, panel?.id ?? '', tab === selectedTab);
    });
    panels.forEach((panel) =>
      panel.setState(
        panel.value === this.#selected,
        tabs.find((tab) => tab.value === panel.value)?.id ?? '',
      ),
    );
    this.#initialised = true;
  }

  #select(tab: KpziTab, user: boolean): void {
    if (!enabled(tab) || tab.value === this.#selected) return;
    const previous = this.#selected;
    this.#selected = tab.value;
    this.value = tab.value;
    this.#sync();
    if (user && previous !== this.#selected) {
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }
  }

  #onActivate = (event: CustomEvent<{ tab: KpziTab }>): void => {
    event.stopPropagation();
    this.#select(event.detail.tab, true);
  };

  #onKeydown = (event: KeyboardEvent): void => {
    const tab = event
      .composedPath()
      .find((node): node is KpziTab => node instanceof HTMLElement && node.localName === TAB_TAG);
    if (!tab) return;
    const tabs = this.#tabs().filter(enabled);
    const index = tabs.indexOf(tab);
    if (index < 0 || tabs.length === 0) return;
    let target = -1;
    const rtl = getComputedStyle(this).direction === 'rtl';
    if (event.key === 'ArrowRight') target = (index + (rtl ? -1 : 1) + tabs.length) % tabs.length;
    if (event.key === 'ArrowLeft') target = (index + (rtl ? 1 : -1) + tabs.length) % tabs.length;
    if (event.key === 'Home') target = 0;
    if (event.key === 'End') target = tabs.length - 1;
    if (target >= 0) {
      event.preventDefault();
      tabs[target].focus();
      if (this.activation === 'automatic') this.#select(tabs[target], true);
    } else if ((event.key === 'Enter' || event.key === ' ') && this.activation === 'manual') {
      event.preventDefault();
      this.#select(tab, true);
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-tabs': KpziTabs;
  }
}
