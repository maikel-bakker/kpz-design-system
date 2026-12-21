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
  /**
   * `standard` (default): always visible in the layout. `modal`: over the page, opened with `open`
   * or `show()`. `auto`: standard while the drawer's parent element is at least 600px wide, modal
   * below.
   */
  mode: oneOf(NAVIGATION_DRAWER_MODES, 'standard'),
  /** Opens a modal drawer. Ignored while the drawer is standard, which is always visible. */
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
 * The drawer can be standard (the default), modal, or responsive `auto`: standard while its parent
 * element is 600px or wider, modal below.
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
  /** The navigation landmark: the drawer itself when standard, inside the dialog when modal. */
  readonly #nav: HTMLElement;
  readonly #heading: HTMLElement;
  readonly #slot: HTMLSlotElement;
  readonly #surface: KpziModalSurfaceController;
  #resizeObserver: ResizeObserver | undefined;
  #observed: Element | null = null;
  #resolvedMode: Exclude<KpziNavigationDrawerMode, 'auto'> = 'standard';
  #wasShown = false;

  constructor() {
    super();
    const dialog = document.createElement('dialog');
    const nav = document.createElement('nav');
    dialog.tabIndex = -1;
    dialog.setAttribute('part', 'navigation-drawer');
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
    nav.append(heading, list);
    this.#dialog = dialog;
    this.#nav = nav;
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
    // `auto` measures the parent element (the layout the drawer sits in), never the drawer itself:
    // a modal drawer takes no space, so its own size would keep it modal.
    this.#resizeObserver = new ResizeObserver(() => this.#onResize());
    this.#observeParent();
    this.updateAll();
  }

  #observeParent(): void {
    const parent = this.mode === 'auto' && this.isConnected ? this.parentElement : null;
    if (parent === this.#observed) return;
    if (this.#observed) this.#resizeObserver?.unobserve(this.#observed);
    this.#observed = parent;
    if (parent) this.#resizeObserver?.observe(parent);
  }

  #onResize(): void {
    const previous = this.#resolvedMode;
    this.#resolveMode();
    if (this.#resolvedMode === previous) return;
    // Becoming modal starts closed, so a resize never throws a dialog over the page.
    if (this.#resolvedMode === 'modal' && this.open) this.open = false;
    else this.updateAll();
  }

  disconnectedCallback(): void {
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = undefined;
    this.#observed = null;
    this.#surface.dispose();
  }

  /** Writes the current state into the shadow DOM. */
  protected override update(): void {
    this.#observeParent();
    this.#resolveMode();
    const modal = this.#resolvedMode === 'modal';
    // Standard: the <nav> is the drawer. Modal: a <dialog> holds the same <nav>, so the
    // destinations stay in a named navigation landmark either way.
    const outer = modal ? this.#dialog : this.#nav;
    if (outer.parentNode !== this.renderRoot) {
      if (modal) {
        this.#dialog.append(this.#nav);
        this.renderRoot.append(this.#dialog);
      } else {
        this.#surface.sync(false);
        this.#dialog.remove();
        this.renderRoot.append(this.#nav);
      }
    }
    this.#dialog.className = 'kpzi-navigation-drawer kpzi-navigation-drawer--modal';
    this.#nav.className = modal ? 'kpzi-navigation-drawer__nav' : 'kpzi-navigation-drawer';
    if (modal) this.#nav.removeAttribute('part');
    else this.#nav.setAttribute('part', 'navigation-drawer');
    for (const element of [this.#nav, this.#dialog]) {
      if (this.label) element.setAttribute('aria-label', this.label);
      else element.removeAttribute('aria-label');
    }
    if (modal && this.isConnected) this.#surface.sync(this.open);
    this.#syncActive();
    // `toggle` reports the modal drawer opening or closing; a standard drawer is always shown.
    const shown = modal && this.open;
    if (shown !== this.#wasShown) {
      this.#wasShown = shown;
      if (this.isConnected) this.dispatchEvent(new Event('toggle'));
    }
  }

  #resolveMode(): void {
    if (this.mode !== 'auto') {
      this.#resolvedMode = this.mode;
      return;
    }
    const width = this.#observed?.getBoundingClientRect().width ?? 0;
    this.#resolvedMode = this.#observed && width < 600 ? 'modal' : 'standard';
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
