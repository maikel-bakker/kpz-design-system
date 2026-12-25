import { KpziElement, RovingFocusController, oneOf, str, warnHostAriaLabel } from '../../core';
import {
  TOOLBAR_ORIENTATIONS,
  TOOLBAR_VARIANTS,
  toolbarHostStyles,
  toolbarStyles,
} from './kpzi-toolbar.css';

export type KpziToolbarVariant = (typeof TOOLBAR_VARIANTS)[number];
export type KpziToolbarOrientation = (typeof TOOLBAR_ORIENTATIONS)[number];

export const KPZI_TOOLBAR_DEFAULT_VARIANT: KpziToolbarVariant = 'docked';
export const KPZI_TOOLBAR_DEFAULT_ORIENTATION: KpziToolbarOrientation = 'horizontal';

/**
 * The public attribute/property API of `<kpzi-toolbar>`. Each key is a reflecting property;
 * the React adapter props and JSX attribute types are derived from this object.
 */
export const toolbarProps = {
  /** Visual form: full-width `docked` or compact `floating`. */
  variant: oneOf(TOOLBAR_VARIANTS, KPZI_TOOLBAR_DEFAULT_VARIANT),
  /** Required accessible name for the toolbar. */
  label: str(),
  /** Arrow-key direction. Vertical navigation is applied to floating toolbars. */
  orientation: oneOf(TOOLBAR_ORIENTATIONS, KPZI_TOOLBAR_DEFAULT_ORIENTATION),
};

const CONTROL_SELECTOR =
  'button, input[type="button"], input[type="submit"], input[type="reset"], [role="button"], kpzi-button, kpzi-icon-button, kpzi-fab';
const SHADOW_BUTTON_HOSTS = new Set(['kpzi-button', 'kpzi-icon-button', 'kpzi-fab']);

/**
 * `<kpzi-toolbar>` groups view actions behind one Tab stop and arrow-key navigation.
 *
 * The named inner `role="toolbar"` receives the required accessible name. The default slot
 * contains controls; the optional `fab` slot places a prominent action beside them. Buttons
 * inside a light-DOM group are discovered individually, so plain button groups compose without
 * a toolbar-specific dependency.
 *
 * @slot - Buttons, button groups and dividers in keyboard order.
 * @slot fab - An optional attached FAB.
 * @attr label - Required accessible name for the toolbar.
 * @attr variant - `docked` (default) or `floating`.
 * @attr orientation - `horizontal` (default) or `vertical`; vertical applies to floating toolbars.
 * @csspart toolbar - The inner `role="toolbar"` element.
 */
export class KpziToolbar extends KpziElement({
  props: toolbarProps,
  styles: [toolbarStyles, toolbarHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #inner: HTMLDivElement;
  readonly #defaultSlot: HTMLSlotElement;
  readonly #fabSlot: HTMLSlotElement;
  #roving: RovingFocusController<HTMLElement>;
  #rovingOrientation: 'horizontal' | 'vertical' = 'horizontal';
  #lastFocused: HTMLElement | null = null;
  #observer: MutationObserver | undefined;

  constructor() {
    super();
    const inner = document.createElement('div');
    inner.className = 'kpzi-toolbar';
    inner.setAttribute('part', 'toolbar');
    inner.setAttribute('role', 'toolbar');

    const defaultSlot = document.createElement('slot');
    const fabSlot = document.createElement('slot');
    fabSlot.name = 'fab';
    inner.append(defaultSlot, fabSlot);
    this.renderRoot.append(inner);

    this.#inner = inner;
    this.#defaultSlot = defaultSlot;
    this.#fabSlot = fabSlot;
    this.#roving = this.#createRovingController();

    defaultSlot.addEventListener('slotchange', this.#refreshTabStops);
    fabSlot.addEventListener('slotchange', this.#refreshTabStops);
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('focusin', this.#onFocusin);
    this.updateAll();
  }

  /** Items in rendered keyboard order, including buttons inside ordinary light-DOM groups. */
  get #items(): HTMLElement[] {
    const result: HTMLElement[] = [];
    const add = (element: Element): void => {
      if (!(element instanceof HTMLElement)) return;
      if (element.matches(CONTROL_SELECTOR)) {
        const target = SHADOW_BUTTON_HOSTS.has(element.localName)
          ? element.shadowRoot?.querySelector<HTMLElement>('[part="button"]')
          : null;
        result.push(target ?? element);
        return;
      }
      for (const child of element.children) add(child);
    };

    for (const slot of [this.#defaultSlot, this.#fabSlot]) {
      for (const element of slot.assignedElements({ flatten: true })) add(element);
    }
    return result;
  }

  connectedCallback(): void {
    warnHostAriaLabel(this);
    this.#observer = new MutationObserver(this.#refreshTabStops);
    this.#observer.observe(this, {
      attributes: true,
      attributeFilter: ['aria-disabled', 'class', 'disabled', 'hidden', 'style'],
      childList: true,
      subtree: true,
    });
    this.#refreshTabStops();
  }

  disconnectedCallback(): void {
    this.#observer?.disconnect();
    this.#observer = undefined;
  }

  /** Applies the component API to the inner toolbar. */
  protected override update(): void {
    const variant = this.variant;
    const vertical = variant === 'floating' && this.orientation === 'vertical';
    this.#inner.className = `kpzi-toolbar kpzi-toolbar--${variant}${vertical ? ' kpzi-toolbar--vertical' : ''}`;
    if (this.label.trim()) this.#inner.setAttribute('aria-label', this.label);
    else this.#inner.removeAttribute('aria-label');
    if (vertical) this.#inner.setAttribute('aria-orientation', 'vertical');
    else this.#inner.removeAttribute('aria-orientation');

    const nextOrientation = this.#effectiveOrientation;
    if (nextOrientation !== this.#rovingOrientation) {
      this.#rovingOrientation = nextOrientation;
      this.#roving = this.#createRovingController();
      this.#refreshTabStops();
    }
  }

  #createRovingController(): RovingFocusController<HTMLElement> {
    return new RovingFocusController({
      items: () => this.#items,
      orientation: this.#effectiveOrientation,
      // Keep focusable aria-disabled controls in the sequence, but skip controls disabled natively.
      skipDisabled: false,
      skip: (item) => this.#isNativeDisabled(item),
      onMove: (item) => this.#focusItem(item),
    });
  }

  #isNativeDisabled(item: HTMLElement): boolean {
    if (item.matches(':disabled') || item.hasAttribute('disabled')) return true;
    const root = item.getRootNode();
    return (
      root instanceof ShadowRoot &&
      (root.host.matches(':disabled') || root.host.hasAttribute('disabled'))
    );
  }

  get #effectiveOrientation(): 'horizontal' | 'vertical' {
    return this.variant === 'floating' && this.orientation === 'vertical'
      ? 'vertical'
      : 'horizontal';
  }

  #canReceiveFocus(item: HTMLElement): boolean {
    return (
      !this.#isNativeDisabled(item) &&
      !item.hidden &&
      item.getClientRects().length > 0 &&
      getComputedStyle(item).visibility === 'visible'
    );
  }

  #refreshTabStops = (): void => {
    const items = this.#items;
    if (
      this.#lastFocused &&
      (!items.includes(this.#lastFocused) || !this.#canReceiveFocus(this.#lastFocused))
    ) {
      this.#lastFocused = null;
    }
    const tabStop = this.#lastFocused ?? items.find((item) => this.#canReceiveFocus(item));
    this.#roving.setTabStop(tabStop);
  };

  #itemFromEvent(event: Event): HTMLElement | undefined {
    const items = this.#items;
    return event
      .composedPath()
      .find((node): node is HTMLElement => node instanceof HTMLElement && items.includes(node));
  }

  #focusItem(item: HTMLElement): boolean {
    item.focus();
    if (!item.matches(':focus')) return false;
    this.#lastFocused = item;
    this.#roving.setTabStop(item);
    return true;
  }

  #onFocusin = (event: FocusEvent): void => {
    const item = this.#itemFromEvent(event);
    if (!item) return;
    this.#lastFocused = item;
    this.#roving.setTabStop(item);
  };

  #onKeydown = (event: KeyboardEvent): void => {
    const item = this.#itemFromEvent(event);
    if (item) this.#roving.handle(event, item);
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-toolbar': KpziToolbar;
  }
}
