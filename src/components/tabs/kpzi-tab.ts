import { KpziElement, bool, str } from '../../core';
import { tabHostStyles, tabsStyles } from './kpzi-tabs.css';

export const tabProps = { value: str(), disabled: bool() };

/** One tab in a kpzi-tabs group. */
export class KpziTab extends KpziElement({
  props: tabProps,
  styles: [tabsStyles, tabHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  readonly #button: HTMLDivElement;

  constructor() {
    super();
    const button = document.createElement('div');
    button.className = 'kpzi-tabs__tab';
    button.setAttribute('part', 'tab');
    const icon = document.createElement('slot');
    icon.name = 'icon';
    icon.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'kpzi-tabs__label';
    label.append(document.createElement('slot'));
    button.append(icon, label);
    this.renderRoot.append(button);
    this.#button = button;
    button.addEventListener(
      'click',
      () => (
        this.focus(),
        this.dispatchEvent(
          new CustomEvent('kpzi-tab-activate', {
            bubbles: true,
            composed: true,
            detail: { tab: this },
          }),
        )
      ),
    );
    this.updateAll();
  }

  connectedCallback(): void {
    this.slot = 'tab';
  }
  get button(): HTMLDivElement {
    return this.#button;
  }
  focus(options?: FocusOptions): void {
    super.focus(options);
  }

  setState(selected: boolean, panelId: string, tabbable: boolean): void {
    this.setAttribute('role', 'tab');
    this.tabIndex = tabbable ? 0 : -1;
    this.setAttribute('aria-selected', String(selected));
    this.setAttribute('aria-disabled', String(this.disabled));
    this.#button.toggleAttribute('data-selected', selected);
    // The inner button lives in a shadow root; ARIA ID references cannot cross that boundary.
    // Keep the relationship on the light-DOM host when available and avoid an invalid reference
    // on the shadow button.
    if (panelId) this.setAttribute('aria-controls', panelId);
    else this.removeAttribute('aria-controls');
    this.#button.toggleAttribute('data-disabled', this.disabled);
  }

  protected override update(): void {
    this.#button.toggleAttribute('data-disabled', this.disabled);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-tab': KpziTab;
  }
}
