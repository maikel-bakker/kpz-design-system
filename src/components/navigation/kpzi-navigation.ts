import { KpziElement, oneOf, str } from '../../core';
import { NAVIGATION_LAYOUTS, navigationHostStyles, navigationStyles } from './kpzi-navigation.css';
import type { KpziNavigationItem } from './kpzi-navigation-item';

export type KpziNavigationLayout = (typeof NAVIGATION_LAYOUTS)[number];
export const KPZI_NAVIGATION_DEFAULT_LAYOUT: KpziNavigationLayout = 'auto';

export const navigationProps = {
  /** Required. The navigation landmark's name, for example "Main". */
  label: str(),
  /** `bar`, `rail`, or `auto`: a bar below 600px of its own inline size, a rail from it up. */
  layout: oneOf(NAVIGATION_LAYOUTS, KPZI_NAVIGATION_DEFAULT_LAYOUT),
  /**
   * The `value` of the destination for the current page. Empty: no destination is current. A click
   * on a destination sets it and fires `change`.
   */
  value: str(),
};

let warnedMissingLabel = false;

/**
 * `<kpzi-navigation>`: switches between 3 to 7 top-level destinations, as a bar or a rail.
 *
 * Renders a native `<nav>` with the HTML/CSS layer's classes. Destinations are
 * `<kpzi-navigation-item>` children; the one whose `value` matches gets `aria-current="page"`.
 *
 * @slot - `<kpzi-navigation-item>` destinations.
 * @slot leading - Rail only: a menu button or FAB above the destinations.
 * @csspart navigation - The `<nav>`.
 * @fires change - `detail: { value, item }`, when a click on a destination changes `value`. The
 *   link still navigates; an app that routes on the client calls `preventDefault()` on the click.
 */
export class KpziNavigation extends KpziElement({
  props: navigationProps,
  styles: [navigationStyles, navigationHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;
  readonly #slot: HTMLSlotElement;

  constructor() {
    super();
    const inner = document.createElement('nav');
    inner.className = 'kpzi-navigation';
    inner.setAttribute('part', 'navigation');
    const leading = document.createElement('div');
    leading.className = 'kpzi-navigation__leading';
    const leadingSlot = document.createElement('slot');
    leadingSlot.name = 'leading';
    leading.append(leadingSlot);
    const list = document.createElement('div');
    list.className = 'kpzi-navigation__list';
    const slot = document.createElement('slot');
    list.append(slot);
    inner.append(leading, list);
    this.renderRoot.append(inner);
    this.#inner = inner;
    this.#slot = slot;
    slot.addEventListener('slotchange', () => this.#sync());
    this.addEventListener('click', this.#onClick);
    this.updateAll();
  }

  connectedCallback(): void {
    if (!warnedMissingLabel && !this.label) {
      warnedMissingLabel = true;
      console.warn('<kpzi-navigation>: set `label`; it names the navigation landmark.', this);
    }
  }

  protected override update(): void {
    this.#inner.className = `kpzi-navigation kpzi-navigation--${this.layout}`;
    if (this.label) this.#inner.setAttribute('aria-label', this.label);
    else this.#inner.removeAttribute('aria-label');
    this.#sync();
  }

  #items(): KpziNavigationItem[] {
    return this.#slot
      .assignedElements()
      .filter((el): el is KpziNavigationItem => el.localName === 'kpzi-navigation-item');
  }

  /** Marks the destination whose `value` matches as current, and no other. */
  #sync(): void {
    for (const item of this.#items())
      item.setActive?.(Boolean(this.value) && item.value === this.value);
  }

  #onClick = (event: MouseEvent): void => {
    const item = event
      .composedPath()
      .find(
        (node): node is KpziNavigationItem =>
          node instanceof HTMLElement && node.localName === 'kpzi-navigation-item',
      );
    if (!item || !item.value || item.value === this.value) return;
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
    'kpzi-navigation': KpziNavigation;
  }
}
