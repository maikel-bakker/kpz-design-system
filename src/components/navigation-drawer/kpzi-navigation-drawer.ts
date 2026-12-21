import { KpziElement, bool, oneOf, str, warnHostAriaLabel } from '../../core';
import {
  NAVIGATION_DRAWER_MODES,
  navigationDrawerHostStyles,
  navigationDrawerStyles,
} from './kpzi-navigation-drawer.css';

export type KpziNavigationDrawerMode = (typeof NAVIGATION_DRAWER_MODES)[number];

export const KPZI_NAVIGATION_DRAWER_DEFAULT_MODE: KpziNavigationDrawerMode = 'auto';

/**
 * The public attribute/property API of `<kpzi-navigation-drawer>`. Each key is a reflecting property; its attribute
 * is the kebab-case form. The React adapter props and the JSX attribute types are derived from this
 * object, so add or change props here only.
 *
 */
export const navigationDrawerProps = {
  /** `standard` is always visible; `auto` is reserved for the responsive modal transition. */
  mode: oneOf(NAVIGATION_DRAWER_MODES, KPZI_NAVIGATION_DRAWER_DEFAULT_MODE),
  /** Whether the modal drawer is open. Has no effect in standard mode until #189 is resolved. */
  open: bool(),
  /** Required. Names the navigation landmark. */
  label: str(),
};

/**
 * `<kpzi-navigation-drawer>`.
 *
 * Visuals come from the HTML/CSS layer (`navigation-drawer.css`): the inner element carries the same
 * `.kpzi-navigation-drawer` classes as plain HTML and the shadow root adopts that stylesheet. This class adds
 * behaviour only.
 *
 * Standard mode is complete. Modal mode is intentionally held at the HTML/CSS seam until the
 * shared modal surface decision in #189 supplies focus containment, Escape, light dismiss and
 * scroll locking for all modal surfaces.
 *
 * @slot - `<kpzi-navigation-item drawer>` destinations, with optional dividers.
 * @slot heading - An optional section heading.
 * @csspart navigation-drawer - The inner native `<nav>`.
 * @fires change - Bubbles when a destination is chosen (detail: `{ item, value }`).
 */
export class KpziNavigationDrawer extends KpziElement({
  props: navigationDrawerProps,
  styles: [navigationDrawerStyles, navigationDrawerHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLElement;
  readonly #heading: HTMLElement;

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
    list.append(document.createElement('slot'));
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
    this.#inner.className = `kpzi-navigation-drawer kpzi-navigation-drawer--${this.mode}`;
    if (this.label) this.#inner.setAttribute('aria-label', this.label);
    else this.#inner.removeAttribute('aria-label');
  }

  #syncHeading(slot: HTMLSlotElement): void {
    this.#heading.hidden = slot.assignedElements().length === 0;
  }

  #onClick = (event: MouseEvent): void => {
    const item = event
      .composedPath()
      .find(
        (node): node is HTMLElement =>
          node instanceof HTMLElement && node.localName === 'kpzi-navigation-item',
      );
    if (!item) return;
    this.dispatchEvent(
      new CustomEvent('change', {
        bubbles: true,
        composed: true,
        detail: { item, value: item.getAttribute('value') },
      }),
    );
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-navigation-drawer': KpziNavigationDrawer;
  }
}
