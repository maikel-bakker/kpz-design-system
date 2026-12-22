import {
  KpziElement,
  OverlayTriggerController,
  anchorPositioningHostStyles,
  anchorPositioningStyles,
  bool,
  isKpziTrigger,
  oneOf,
  str,
  warnHostAriaLabel,
  type KpziAnchorDisposer,
} from '../../core';
import { MENU_PLACEMENTS, menuDividerStyles, menuHostStyles, menuStyles } from './kpzi-menu.css';
import type { KpziMenuItem } from './kpzi-menu-item';

export type KpziMenuPlacement = (typeof MENU_PLACEMENTS)[number];

export const KPZI_MENU_DEFAULT_PLACEMENT: KpziMenuPlacement = 'block-end-start';

/** Tag of the items the menu manages. */
const ITEM_TAG = 'kpzi-menu-item';

/** How long typed characters keep adding to one typeahead search. */
const TYPEAHEAD_TIMEOUT = 500;

/** Attributes the menu sets on its trigger, removed again when the trigger changes. */
const TRIGGER_ATTRIBUTES = ['aria-haspopup', 'aria-expanded', 'aria-controls'] as const;

/** The `detail` of the menu's `select` event. */
export interface KpziMenuSelectDetail {
  /** The activated item. */
  readonly item: KpziMenuItem;
  /** The item's `value`, or its label text when `value` is not set. */
  readonly value: string;
}

/**
 * The public attribute/property API of `<kpzi-menu>`. Each key is a reflecting property; its
 * attribute is the kebab-case form. The React adapter props and the JSX attribute types are
 * derived from this object, so add or change props here only.
 */
export const menuProps = {
  /**
   * The id of the trigger button in the menu's own tree scope, for layouts where wrapping the
   * trigger (`slot="trigger"`, the default) would break a flex or grid row. A slotted trigger wins.
   * With `for`, the host itself becomes the popover.
   */
  for: str(),
  /**
   * The menu's accessible name. Without it the menu takes its name from the trigger (its
   * `aria-label`, `label` or text), which suits a trigger like "Sort" or "More actions".
   */
  label: str(),
  /**
   * Where the menu opens, relative to the trigger, in logical terms: `block-end-start` (default:
   * below, aligned to the inline start), and the other side and alignment pairs of the anchor
   * helper. The menu flips to the opposite side when it does not fit.
   */
  placement: oneOf(MENU_PLACEMENTS, KPZI_MENU_DEFAULT_PLACEMENT),
  /** Whether the menu is open. Reflects; set it to open or close the menu from code. */
  open: bool(),
};

const exposesAria = (trigger: HTMLElement): boolean =>
  !(trigger.localName.includes('-') && trigger.shadowRoot);

/**
 * True for an item the arrow keys and typeahead can move to: rendered. Disabled items are included:
 * they stay focusable and only their activation is ignored (#150). An item hidden with CSS cannot
 * take focus, so roving focus would get stuck on it.
 */
const isNavigable = (item: KpziMenuItem): boolean =>
  !item.hasAttribute('hidden') &&
  (typeof item.checkVisibility !== 'function' || item.checkVisibility());

/**
 * `<kpzi-menu>`: a temporary list of actions or choices opened from a trigger button, following
 * the APG menu button pattern.
 *
 * The trigger is a button wrapped in `slot="trigger"` (a native `<button>`, `<kpzi-button>` or
 * `<kpzi-icon-button>`), or named with `for` (see `OverlayTriggerController`). The menu sets
 * `aria-haspopup="menu"` and `aria-expanded` on it, opens on click, Enter, Space, ArrowDown
 * (first item) or ArrowUp (last item), and renders the items in a `<div class="kpzi-menu"
 * role="menu">` in the top layer (the Popover API, `auto`, so an outside click or Escape closes
 * it), anchored to the trigger with the core anchor helper. In the menu, ArrowDown and ArrowUp
 * move focus (wrapping), Home and End go to the first and last item, a printable character jumps
 * to the next item starting with it, Escape closes and returns focus to the trigger, and Tab
 * closes and moves on. Disabled items stay focusable (#150). Visuals come from the HTML/CSS layer
 * (`menu.css`).
 *
 * @slot - The `<kpzi-menu-item>` elements, and `<hr>` dividers between groups.
 * @slot trigger - The button that opens the menu.
 * @csspart menu - The `<div class="kpzi-menu" role="menu">` container.
 * @csspart trigger - The wrapper around the trigger slot: the anchor when wrapping.
 * @fires select - Bubbles, composed and cancelable, when the user activates an item, with
 *   `detail: { item, value }`. Cancel it to keep the menu open and the item unchanged.
 * @fires toggle - A `ToggleEvent` from the host when the menu opens or closes (`newState`).
 */
export class KpziMenu extends KpziElement({
  props: menuProps,
  // The anchor rules first, so the layer's size limits win over their generic 100% limits.
  styles: [
    anchorPositioningStyles,
    anchorPositioningHostStyles,
    menuStyles,
    menuDividerStyles,
    menuHostStyles,
  ],
  shadow: { mode: 'open' },
}) {
  readonly #menu: HTMLDivElement;
  readonly #controller: OverlayTriggerController;
  #disposeAnchor: KpziAnchorDisposer | null = null;
  /** The element that is the popover: the inner menu when wrapping, the host with `for`. */
  #popup: HTMLElement;
  /** True while the host carries a `popover` attribute this element set. */
  #hostIsPopover = false;
  /** Set on pointerdown on the trigger: the open state before light dismiss can close it. */
  #openAtPointerDown = false;
  #typeahead = '';
  #typeaheadTimer: ReturnType<typeof setTimeout> | undefined;
  #syncingOpen = false;

  constructor() {
    super();
    const wrapper = document.createElement('span');
    wrapper.className = 'trigger';
    wrapper.setAttribute('part', 'trigger');
    const triggerSlot = document.createElement('slot');
    triggerSlot.name = 'trigger';
    wrapper.append(triggerSlot);

    const menu = document.createElement('div');
    menu.className = 'kpzi-menu';
    menu.setAttribute('part', 'menu');
    menu.setAttribute('role', 'menu');
    menu.popover = 'auto';
    menu.append(document.createElement('slot'));

    this.renderRoot.append(wrapper, menu);
    this.#menu = menu;
    this.#popup = menu;
    menu.addEventListener('toggle', this.#onToggle);

    this.#controller = new OverlayTriggerController(this, {
      slot: triggerSlot,
      wrapper,
      onChange: this.#onTriggerChange,
    });

    this.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKeydown);

    this.updateAll();
  }

  // ---- Properties ----
  // Schema props (for, label, placement, open) are generated from `menuProps` by KpziElement.

  /** The trigger button, or `null` when none is found. */
  get trigger(): HTMLElement | null {
    return this.#controller.trigger;
  }

  /** The items of this menu, in document order (not those of a nested menu). */
  get items(): KpziMenuItem[] {
    const items = [...this.querySelectorAll<KpziMenuItem>(ITEM_TAG)].filter(
      (item) => item.closest('kpzi-menu') === this,
    );
    const renderedSlot = this.#menu.querySelector<HTMLSlotElement>('slot:not([name])');
    for (const element of renderedSlot?.assignedElements({ flatten: true }) ?? []) {
      if (element.localName === ITEM_TAG && !items.includes(element as KpziMenuItem)) {
        items.push(element as KpziMenuItem);
      }
    }
    return items;
  }

  /** Opens the menu. `focus` moves focus to the first or last item (default: none). */
  show(focus: 'first' | 'last' | null = null): void {
    this.#show(focus);
  }

  /** Closes the menu. With `restoreFocus`, focus returns to the trigger. */
  hide(restoreFocus = false): void {
    this.#hide(restoreFocus);
  }

  /** Opens the menu when closed, and closes it when open. */
  toggle(): void {
    if (this.#isOpen) this.#hide(false);
    else this.#show(null);
  }

  // ---- Lifecycle ----

  connectedCallback(): void {
    warnHostAriaLabel(this);
    this.#controller.connect();
    this.#applyMode();
    if (this.open) this.#show(null);
  }

  disconnectedCallback(): void {
    clearTimeout(this.#typeaheadTimer);
    this.ownerDocument.removeEventListener('pointerdown', this.#onDocumentPointerdown, true);
    this.#controller.disconnect();
    this.#disposeAnchor?.();
    this.#disposeAnchor = null;
  }

  // ---- Internals ----

  get #isOpen(): boolean {
    return this.#popup.matches(':popover-open');
  }

  #setOpenState(open: boolean): void {
    if (this.open === open) return;
    this.#syncingOpen = true;
    this.open = open;
    this.#syncingOpen = false;
  }

  /**
   * Wrapping: the inner menu is the popover and the host takes no box. With `for`: the host is the
   * popover, so it can be anchored to a trigger in the light DOM.
   */
  #applyMode(): void {
    const forMode = this.#controller.mode === 'for';
    if (forMode === this.#hostIsPopover) return;
    if (this.#isOpen) this.#hide(false);
    const popup = forMode ? this : this.#menu;

    this.#popup.removeEventListener('toggle', this.#onToggle);
    if (forMode) {
      this.#menu.removeAttribute('popover');
      this.popover = 'auto';
      this.#hostIsPopover = true;
    } else {
      if (this.#hostIsPopover) this.removeAttribute('popover');
      this.#hostIsPopover = false;
      this.#menu.popover = 'auto';
    }
    this.#popup = popup;
    popup.addEventListener('toggle', this.#onToggle);
    this.#syncTrigger();
  }

  #show(focus: 'first' | 'last' | null): void {
    this.#controller.resolve();
    this.#applyMode();
    if (!this.isConnected || !this.#popup.hasAttribute('popover')) return;
    if (!this.#isOpen) {
      this.#syncName();
      this.#disposeAnchor?.();
      this.#disposeAnchor = this.#controller.anchor(this.#popup, { placement: this.placement });
      this.#popup.showPopover();
    }
    this.#setOpenState(true);
    this.#syncTrigger();
    if (focus === 'first') this.#focusItem(this.#navigable()[0]);
    else if (focus === 'last') this.#focusItem(this.#navigable().at(-1));
  }

  #hide(restoreFocus: boolean): void {
    if (restoreFocus) this.trigger?.focus();
    if (this.#isOpen) this.#popup.hidePopover();
    this.#setOpenState(false);
    this.#syncTrigger();
  }

  #onToggle = (event: Event): void => {
    const open = (event as ToggleEvent).newState === 'open';
    if (open) {
      this.ownerDocument.addEventListener('pointerdown', this.#onDocumentPointerdown, true);
    } else {
      this.ownerDocument.removeEventListener('pointerdown', this.#onDocumentPointerdown, true);
      this.#disposeAnchor?.();
      this.#disposeAnchor = null;
    }
    this.#setOpenState(open);
    this.#syncTrigger();
    // The inner menu's toggle event does not leave the shadow root; the host's own does.
    if (this.#popup === this.#menu) {
      const { oldState, newState } = event as ToggleEvent;
      this.dispatchEvent(new ToggleEvent('toggle', { oldState, newState }));
    }
  };

  #onTriggerChange = (trigger: HTMLElement | null, previous: HTMLElement | null): void => {
    if (previous) {
      if (isKpziTrigger(previous)) {
        previous.removeAttribute('expanded');
        previous.removeAttribute('haspopup');
      } else if (exposesAria(previous)) {
        for (const name of TRIGGER_ATTRIBUTES) previous.removeAttribute(name);
      }
      previous.removeEventListener('click', this.#onTriggerClick);
      previous.removeEventListener('keydown', this.#onTriggerKeydown);
      previous.removeEventListener('pointerdown', this.#onTriggerPointerdown, true);
    }
    if (trigger) {
      trigger.addEventListener('click', this.#onTriggerClick);
      trigger.addEventListener('keydown', this.#onTriggerKeydown);
      trigger.addEventListener('pointerdown', this.#onTriggerPointerdown, true);
    }
    if (this.isConnected) this.#applyMode();
    this.#syncTrigger();
    this.#syncName();
  };

  /** Synchronize popup state without crossing a trigger's shadow boundary. */
  #syncTrigger(): void {
    const trigger = this.trigger;
    if (!trigger) return;
    if (isKpziTrigger(trigger)) {
      trigger.setAttribute('haspopup', 'menu');
      trigger.setAttribute('expanded', String(this.#isOpen));
      return;
    }
    if (!exposesAria(trigger)) return;
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', String(this.#isOpen));
    if (this.#controller.mode === 'for' && this.id) trigger.setAttribute('aria-controls', this.id);
    else trigger.removeAttribute('aria-controls');
  }

  /** The menu's accessible name: `label`, or the trigger's name. */
  #syncName(): void {
    const trigger = this.trigger;
    const name =
      this.label ||
      trigger?.getAttribute('aria-label') ||
      trigger?.getAttribute('label') ||
      (trigger?.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (name) this.#menu.setAttribute('aria-label', name);
    else this.#menu.removeAttribute('aria-label');
  }

  #navigable(): KpziMenuItem[] {
    return this.items.filter(isNavigable);
  }

  #focusItem(item: KpziMenuItem | undefined): void {
    item?.focus();
  }

  /** The item an event came from, when it belongs to this menu. */
  #itemOf(event: Event): KpziMenuItem | undefined {
    for (const node of event.composedPath()) {
      if (node === this) return undefined;
      if (node instanceof HTMLElement && node.localName === ITEM_TAG) {
        return this.items.includes(node as KpziMenuItem) ? (node as KpziMenuItem) : undefined;
      }
    }
    return undefined;
  }

  /**
   * Closes the menu on a press outside it and its trigger. The `auto` popover light-dismisses on
   * its own; this also covers presses the browser does not light-dismiss for, such as presses
   * inside another shadow root's popover or synthetic pointer events.
   */
  #onDocumentPointerdown = (event: PointerEvent): void => {
    const path = event.composedPath();
    const trigger = this.trigger;
    if (path.includes(this) || (trigger && path.includes(trigger))) return;
    this.#hide(false);
  };

  #onTriggerPointerdown = (): void => {
    this.#openAtPointerDown = this.#isOpen;
  };

  #onTriggerClick = (): void => {
    // A click on the trigger of an open menu: light dismiss closed it on pointerdown, so this
    // click must not open it again.
    const wasOpen = this.#openAtPointerDown || this.#isOpen;
    this.#openAtPointerDown = false;
    if (wasOpen) this.#hide(false);
    else this.#show('first');
  };

  #onTriggerKeydown = (event: KeyboardEvent): void => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    this.#show(event.key === 'ArrowDown' ? 'first' : 'last');
  };

  #onClick = (event: MouseEvent): void => {
    const item = this.#itemOf(event);
    if (!item || item.disabled) return;
    this.#activate(item);
  };

  #activate(item: KpziMenuItem): void {
    const value = item.value || item.labelText;
    const select = new CustomEvent<KpziMenuSelectDetail>('select', {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { item, value },
    });
    if (!this.dispatchEvent(select)) return;

    if (item.type === 'checkbox') {
      item.checked = !item.checked;
      item.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      return;
    }
    if (item.type === 'radio' && !item.checked) {
      const group = item.group;
      for (const other of this.items) {
        if (other !== item && other.type === 'radio' && other.group === group) {
          other.checked = false;
        }
      }
      item.checked = true;
      item.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }
    this.#hide(true);
  }

  #onKeydown = (event: KeyboardEvent): void => {
    const item = this.#itemOf(event);
    if (!item || event.altKey || event.ctrlKey || event.metaKey) return;
    const items = this.#navigable();
    const index = items.indexOf(item);

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        if (items.length === 0) return;
        const step = event.key === 'ArrowDown' ? 1 : -1;
        const from = index < 0 ? (step > 0 ? -1 : 0) : index;
        this.#focusItem(items[(from + step + items.length) % items.length]);
        return;
      }
      case 'Home':
        event.preventDefault();
        this.#focusItem(items[0]);
        return;
      case 'End':
        event.preventDefault();
        this.#focusItem(items.at(-1));
        return;
      case 'Escape':
        event.preventDefault();
        // Keep an enclosing dialog or popover open: this Escape belongs to the menu.
        event.stopPropagation();
        this.#hide(true);
        return;
      case 'Tab':
        // Not prevented: focus goes back to the trigger, then the browser moves it on from there.
        this.#hide(true);
        return;
      default:
        // One printable character (astral characters are two UTF-16 units), not while an input
        // method is composing.
        if (
          !event.isComposing &&
          [...event.key].length === 1 &&
          !(event.key === ' ' && this.#typeahead === '')
        ) {
          event.preventDefault();
          this.#typeaheadTo(event.key, items, index);
        }
    }
  };

  /** Moves focus to the next item whose label starts with the typed characters. */
  #typeaheadTo(char: string, items: KpziMenuItem[], index: number): void {
    clearTimeout(this.#typeaheadTimer);
    this.#typeaheadTimer = setTimeout(() => {
      this.#typeahead = '';
    }, TYPEAHEAD_TIMEOUT);

    const query = (this.#typeahead + char).toLocaleLowerCase();
    // One character repeated ("a", "a") cycles through the items starting with it.
    const repeated = [...query].every((c) => c === query[0]);
    this.#typeahead = query;
    const search = repeated ? query[0] : query;
    // A longer search may stay on the current item; a new or repeated one starts after it.
    const start = repeated ? index + 1 : Math.max(index, 0);
    for (let offset = 0; offset < items.length; offset++) {
      const candidate = items[(start + offset) % items.length];
      if (candidate.labelText.toLocaleLowerCase().startsWith(search)) {
        this.#focusItem(candidate);
        return;
      }
    }
  }

  /** Writes the current state into the shadow DOM. */
  protected override update(changed?: ReadonlySet<keyof typeof menuProps>): void {
    if (!changed || changed.has('for')) {
      this.#controller.resolve();
      if (this.isConnected) this.#applyMode();
    }
    if (!changed || changed.has('label')) this.#syncName();
    if (changed?.has('placement') && this.#isOpen) {
      this.#disposeAnchor?.();
      this.#disposeAnchor = this.#controller.anchor(this.#popup, { placement: this.placement });
    }
    if (changed?.has('open') && !this.#syncingOpen && this.isConnected) {
      if (this.open && !this.#isOpen) this.#show(null);
      else if (!this.open && this.#isOpen) this.#hide(false);
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-menu': KpziMenu;
  }
}
