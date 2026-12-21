import {
  KpziElement,
  KpziModalSurfaceController,
  bool,
  oneOf,
  str,
  warnHostAriaLabel,
} from '../../core';
import type { KpziNavigationItem } from '../navigation/kpzi-navigation-item';
import { navigationDrawerHostStyles, navigationDrawerStyles } from './kpzi-navigation-drawer.css';

export const NAVIGATION_DRAWER_MODES = ['standard', 'modal', 'auto'] as const;
export type KpziNavigationDrawerMode = (typeof NAVIGATION_DRAWER_MODES)[number];

/**
 * The public attribute/property API of `<kpzi-navigation-drawer>`. Each key is a reflecting property; its attribute
 * is the kebab-case form. The React adapter props and the JSX attribute types are derived from this
 * object, so add or change props here only.
 *
 */
export const navigationDrawerProps = {
  /** Required. Names the navigation landmark. */
  label: str(),
  /** Always visible in the layout, modal over the page, or standard when the container is at least 600px wide. */
  mode: oneOf(NAVIGATION_DRAWER_MODES, 'auto'),
  /** Opens a modal drawer. Ignored by standard mode, which is always visible. */
  open: bool(),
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
 * The drawer can be standard, modal, or responsive `auto`: standard at 600px and wider, modal below.
 * Modal mode uses the shared native-dialog surface: top layer, scrim, inert page, focus in and back,
 * Escape and light dismiss. Choosing a destination closes a modal drawer.
 *
 * @slot - `<kpzi-navigation-item drawer>` destinations, with optional dividers.
 * @slot heading - An optional heading at the top of the drawer: slot a real heading element
 * (`<h2 slot="heading">`) so the structure is announced.
 * @csspart navigation-drawer - The inner native `<nav>`.
 * @fires toggle - When the modal drawer opens or closes.
 * @fires change - `detail: { value, item }`, when a click on a destination changes `value`. The
 * link still navigates.
 */
export class KpziNavigationDrawer extends KpziElement({
  props: navigationDrawerProps,
  styles: [navigationDrawerStyles, navigationDrawerHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #dialog: HTMLDialogElement;
  readonly #aside: HTMLElement;
  readonly #heading: HTMLElement;
  readonly #slot: HTMLSlotElement;
  readonly #parts: HTMLElement[];
  readonly #surface: KpziModalSurfaceController;
  #resizeObserver: ResizeObserver | undefined;
  #resolvedMode: Exclude<KpziNavigationDrawerMode, 'auto'> = 'standard';
  #wasOpen = false;

  constructor() {
    super();
    const dialog = document.createElement('dialog');
    const aside = document.createElement('aside');
    dialog.tabIndex = -1;
    dialog.setAttribute('part', 'navigation-drawer');
    aside.setAttribute('part', 'navigation-drawer');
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
    dialog.append(heading, list);
    aside.append(heading, list);
    this.#parts = [heading, list];
    this.#dialog = dialog;
    this.#aside = aside;
    this.#heading = heading;
    headingSlot.addEventListener('slotchange', () => this.#syncHeading(headingSlot));
    this.addEventListener('click', this.#onClick);
    this.#surface = new KpziModalSurfaceController(dialog, {
      lightDismiss: () => true,
      escapeRoot: this,
      focusInitial: () => this.#focusInitial(),
      onClose: () => {
        if (this.#resolvedMode === 'modal') this.open = false;
      },
    });
    this.updateAll();
  }

  connectedCallback(): void {
    warnHostAriaLabel(this);
    this.#syncHeading(this.#heading.querySelector('slot')!);
    this.#resizeObserver = new ResizeObserver(([entry]) => {
      const next = this.mode === 'auto' && entry.contentRect.width < 600 ? 'modal' : 'standard';
      if (next !== this.#resolvedMode) {
        this.#resolvedMode = next;
        this.updateAll();
      }
    });
    this.#resizeObserver.observe(this);
    this.#resolveMode();
    this.updateAll();
  }

  disconnectedCallback(): void {
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = undefined;
    this.#surface.dispose();
  }

  /** Writes the current state into the shadow DOM. */
  protected override update(): void {
    this.#resolveMode();
    const inner = this.#resolvedMode === 'modal' ? this.#dialog : this.#aside;
    const other = this.#resolvedMode === 'modal' ? this.#aside : this.#dialog;
    if (inner.parentNode !== this.renderRoot) {
      other.remove();
      inner.append(...this.#parts);
      this.renderRoot.append(inner);
    }
    inner.className = `kpzi-navigation-drawer${this.#resolvedMode === 'modal' ? ' kpzi-navigation-drawer--modal' : ''}`;
    if (this.label) inner.setAttribute('aria-label', this.label);
    else inner.removeAttribute('aria-label');
    if (this.#resolvedMode === 'standard') {
      this.#dialog.removeAttribute('open');
      this.#aside.hidden = false;
    } else if (this.isConnected) {
      this.#surface.sync(this.open);
    }
    this.#syncActive();
    if (this.open !== this.#wasOpen) {
      this.#wasOpen = this.open;
      if (this.isConnected) this.dispatchEvent(new Event('toggle'));
    }
  }

  #resolveMode(): void {
    if (this.mode !== 'auto') this.#resolvedMode = this.mode;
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
    if (this.#resolvedMode === 'modal') this.hide();
  };

  show(): void {
    this.open = true;
  }

  hide(): void {
    this.open = false;
  }

  #focusInitial(): void {
    const target = this.#slot
      .assignedElements({ flatten: true })
      .flatMap((element) => [element, ...element.querySelectorAll('*')])
      .find(
        (element): element is HTMLElement =>
          element instanceof HTMLElement &&
          !element.matches(':disabled') &&
          (element.tabIndex >= 0 || Boolean(element.shadowRoot?.delegatesFocus)) &&
          element.checkVisibility(),
      );
    if (target) target.focus();
    else this.#dialog.focus();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-navigation-drawer': KpziNavigationDrawer;
  }
}
