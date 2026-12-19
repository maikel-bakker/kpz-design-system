import { KpziElement, str } from '../../core';
import { tabsChildHostStyles, tabsStyles } from './kpzi-tabs.css';

export const tabPanelProps = { value: str() };

/** The panel associated with one kpzi-tab. */
export class KpziTabPanel extends KpziElement({
  props: tabPanelProps,
  styles: [tabsStyles, tabsChildHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #panel: HTMLElement;

  constructor() {
    super();
    const panel = document.createElement('section');
    panel.className = 'kpzi-tabs__panel';
    panel.setAttribute('part', 'panel');
    panel.append(document.createElement('slot'));
    this.renderRoot.append(panel);
    this.#panel = panel;
    this.updateAll();
  }

  connectedCallback(): void {
    this.slot = 'panel';
  }

  setState(selected: boolean, tabId: string): void {
    if (this.hidden !== !selected) this.hidden = !selected;
    this.setAttribute('role', 'tabpanel');
    if (tabId) this.setAttribute('aria-labelledby', tabId);
    else this.removeAttribute('aria-labelledby');
    this.#panel.hidden = !selected;
    if (tabId) this.#panel.setAttribute('aria-labelledby', tabId);
    else this.#panel.removeAttribute('aria-labelledby');
    this.#panel.tabIndex =
      selected &&
      !this.#panel.querySelector('a,button,input,select,textarea,[tabindex]:not([tabindex="-1"])')
        ? 0
        : -1;
  }

  protected override update(): void {}
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-tab-panel': KpziTabPanel;
  }
}
