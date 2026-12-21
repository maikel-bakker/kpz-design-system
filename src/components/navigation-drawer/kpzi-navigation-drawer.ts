import { KpziElement, str, warnHostAriaLabel } from '../../core';
import type { KpziNavigationItem } from '../navigation/kpzi-navigation-item';
import { navigationDrawerHostStyles, navigationDrawerStyles } from './kpzi-navigation-drawer.css';

/**
 * The public attribute/property API of `<kpzi-navigation-drawer>`. Each key is a reflecting property; its attribute
 * is the kebab-case form. The React adapter props and the JSX attribute types are derived from this
 * object, so add or change props here only.
 *
 */
export const navigationDrawerProps = {
  /** Required. Names the navigation landmark. */
  label: str(),
  /**
   * The `value` of the destination for the current page. Empty: no destination is current. A click
   * on a destination sets it and fires `change`.
   */
  value: str(),
};

/**
 * `<kpzi-navigation-drawer>`.
 *
 * Visuals come from the HTML/CSS layer (`navigation-drawer.css`): the inner element carries the same
 * `.kpzi-navigation-drawer` classes as plain HTML and the shadow root adopts that stylesheet. This class adds
 * behaviour only.
 *
 * This is the standard drawer: in the layout at the inline start, always visible. The modal drawer
 * follows once the shared modal surface (#189) is settled.
 *
 * @slot - `<kpzi-navigation-item drawer>` destinations, with optional dividers.
 * @slot heading - An optional heading at the top of the drawer: slot a real heading element
 * (`<h2 slot="heading">`) so the structure is announced.
 * @csspart navigation-drawer - The inner native `<nav>`.
 * @fires change - `detail: { value, item }`, when a click on a destination changes `value`. The
 * link still navigates.
 */
export class KpziNavigationDrawer extends KpziElement({
  props: navigationDrawerProps,
  styles: [navigationDrawerStyles, navigationDrawerHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;
  readonly #heading: HTMLElement;
  readonly #slot: HTMLSlotElement;

  constructor() {
    super();
    const inner = document.createElement('nav');
    inner.className = 'kpzi-navigation-drawer';
    inner.setAttribute('part', 'navigation-drawer');
    const heading = document.createElement('div');
    heading.className = 'kpzi-navigation-drawer__heading';
    const headingSlot = document.createElement('slot');
    headingSlot.name = 'heading';
    heading.append(headingSlot);
    const list = document.createElement('div');
    list.className = 'kpzi-navigation-drawer__list';
    const slot = document.createElement('slot');
    list.append(slot);
    this.#slot = slot;
    slot.addEventListener('slotchange', () => this.#syncActive());
    inner.append(heading, list);
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.#heading = heading;
    headingSlot.addEventListener('slotchange', () => this.#syncHeading(headingSlot));
    this.addEventListener('click', this.#onClick);
    this.updateAll();
  }

  connectedCallback(): void {
    warnHostAriaLabel(this);
    this.#syncHeading(this.#heading.querySelector('slot')!);
  }

  /** Writes the current state into the shadow DOM. */
  protected override update(): void {
    if (this.label) this.#inner.setAttribute('aria-label', this.label);
    else this.#inner.removeAttribute('aria-label');
    this.#syncActive();
  }

  #items(): KpziNavigationItem[] {
    return this.#slot
      .assignedElements()
      .filter((el): el is KpziNavigationItem => el.localName === 'kpzi-navigation-item');
  }

  /** Marks the destination whose `value` matches as current, and no other (as navigation does). */
  #syncActive(): void {
    for (const item of this.#items())
      item.setActive?.(Boolean(this.value) && item.value === this.value);
  }

  #syncHeading(slot: HTMLSlotElement): void {
    this.#heading.hidden = slot.assignedElements().length === 0;
  }

  #onClick = (event: MouseEvent): void => {
    const item = event
      .composedPath()
      .find(
        (node): node is KpziNavigationItem =>
          node instanceof HTMLElement && node.localName === 'kpzi-navigation-item',
      );
    if (!item || !item.value || item.value === this.value) return;
    // A modified or middle click opens the link elsewhere: this page's destination doesn't change.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    this.value = item.value;
    this.dispatchEvent(
      new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: { value: item.value, item },
      }),
    );
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-navigation-drawer': KpziNavigationDrawer;
  }
}
