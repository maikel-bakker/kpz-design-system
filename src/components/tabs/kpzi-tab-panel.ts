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
  readonly #slot: HTMLSlotElement;

  constructor() {
    super();
    const panel = document.createElement('section');
    panel.className = 'kpzi-tabs__panel';
    panel.setAttribute('part', 'panel');
    const slot = document.createElement('slot');
    panel.append(slot);
    this.renderRoot.append(panel);
    this.#panel = panel;
    this.#slot = slot;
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
    const hasFocusableContent = this.#slot
      .assignedElements({ flatten: true })
      .some(
        (element) =>
          element.matches('a,button,input,select,textarea,[tabindex]:not([tabindex="-1"])') ||
          Boolean(
            element.querySelector('a,button,input,select,textarea,[tabindex]:not([tabindex="-1"])'),
          ),
      );
    this.tabIndex = selected && !hasFocusableContent ? 0 : -1;
  }

  protected override update(): void {}
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-tab-panel': KpziTabPanel;
  }
}
