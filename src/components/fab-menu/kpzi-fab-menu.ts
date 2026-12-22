import {
  KpziElement,
  OverlayTriggerController,
  anchorPositioningStyles,
  bool,
  isKpziTrigger,
  str,
  type KpziAnchorDisposer,
} from '../../core';
import '../../icons/close';
import '../fab/index';
import { fabMenuHostStyles, fabMenuStyles } from './kpzi-fab-menu.css';
import type { KpziFabMenuItem } from './kpzi-fab-menu-item';

const ITEM_TAG = 'kpzi-fab-menu-item';

/** The `detail` of the menu's `select` event. */
export interface KpziFabMenuSelectDetail {
  /** The activated item. */
  readonly item: KpziFabMenuItem;
  /** The item's `value`, or its label text when `value` is not set. */
  readonly value: string;
}

/** Public API for `<kpzi-fab-menu>`. */
export const fabMenuProps = {
  /** The menu's accessible name; defaults to the trigger's name. */
  label: str(),
  /** Whether the menu is open. Reflects and may be controlled from code. */
  open: bool(),
};

/**
 * A short menu of related primary actions opened from a floating action button.
 *
 * The slotted FAB stays where the application places it. The menu opens above and aligns to the
 * trigger's inline-end, and changes only the FAB's decorative icon while open; its label remains
 * stable. Items use menu keyboard behaviour and selecting one emits a `select` event.
 *
 * @slot trigger - The `<kpzi-fab>` that opens the menu.
 * @slot - The `<kpzi-fab-menu-item>` actions.
 * @csspart trigger - The wrapper around the FAB trigger.
 * @csspart menu - The `<div role="menu">` popup.
 * @fires select - Bubbles, composed and cancelable when an item is activated; detail is
 *   `{ item, value }`. Cancel it to keep the menu open.
 * @fires toggle - A bubbling `ToggleEvent` when the menu opens or closes.
 */
export class KpziFabMenu extends KpziElement({
  props: fabMenuProps,
  styles: [anchorPositioningStyles, fabMenuStyles, fabMenuHostStyles],
  shadow: { mode: 'open' },
}) {
  readonly #menu: HTMLDivElement;
  readonly #controller: OverlayTriggerController;
  #disposeAnchor: KpziAnchorDisposer | null = null;
  #openAtPointerDown = false;
  #syncingOpen = false;
  #savedIcon: { trigger: HTMLElement; icon: string } | undefined;

  constructor() {
    super();
    const wrapper = document.createElement('span');
    wrapper.className = 'trigger';
    wrapper.setAttribute('part', 'trigger');
    const triggerSlot = document.createElement('slot');
    triggerSlot.name = 'trigger';
    wrapper.append(triggerSlot);

    const menu = document.createElement('div');
    menu.className = 'kpzi-fab-menu';
    menu.setAttribute('part', 'menu');
    menu.setAttribute('role', 'menu');
    menu.popover = 'auto';
    menu.append(document.createElement('slot'));
    this.renderRoot.append(wrapper, menu);
    this.#menu = menu;
    this.#menu.addEventListener('toggle', this.#onToggle);
    this.#controller = new OverlayTriggerController(this, {
      slot: triggerSlot,
      wrapper,
      onChange: this.#onTriggerChange,
    });
    this.addEventListener('click', this.#onItemClick);
    this.addEventListener('keydown', this.#onItemKeydown);
    this.updateAll();
  }

  /** The current `<kpzi-fab>` trigger, or `null` when it is missing. */
  get trigger(): HTMLElement | null {
    return this.#controller.trigger;
  }

  /** The items of this menu in source order. */
  get items(): KpziFabMenuItem[] {
    return [...this.querySelectorAll<KpziFabMenuItem>(ITEM_TAG)].filter(
      (item) => item.closest('kpzi-fab-menu') === this,
    );
  }

  /** Opens the menu. `focus` moves focus to the first or last item (default: none). */
  show(focus: 'first' | 'last' | null = null): void {
    this.#show(focus);
  }

  /** Closes the menu; optionally returns focus to the trigger. */
  hide(restoreFocus = false): void {
    this.#hide(restoreFocus);
  }

  /** Opens or closes the menu without moving focus. */
  toggle(): void {
    if (this.#isOpen) this.#hide(false);
    else this.#show(null);
  }

  connectedCallback(): void {
    this.#controller.connect();
    if (this.open) this.#show(null);
  }

  disconnectedCallback(): void {
    this.ownerDocument.removeEventListener('pointerdown', this.#onDocumentPointerdown, true);
    this.#controller.disconnect();
    this.#disposeAnchor?.();
    this.#disposeAnchor = null;
    this.#restoreTriggerIcon();
  }

  get #isOpen(): boolean {
    return this.#menu.matches(':popover-open');
  }

  #show(focus: 'first' | 'last' | null): void {
    const trigger = this.#controller.resolve();
    if (!this.isConnected || !trigger || this.#triggerDisabled(trigger)) return;
    if (!this.#isOpen) {
      this.#syncName();
      this.#disposeAnchor?.();
      this.#disposeAnchor = this.#controller.anchor(this.#menu, {
        placement: 'block-start-end',
      });
      this.#menu.showPopover();
      this.#setTriggerIcon(true);
      this.ownerDocument.addEventListener('pointerdown', this.#onDocumentPointerdown, true);
    }
    this.#syncTrigger();
    if (focus === 'first') this.#focusItem(this.#navigableItems()[0]);
    else if (focus === 'last') this.#focusItem(this.#navigableItems().at(-1));
  }

  #hide(restoreFocus: boolean): void {
    if (restoreFocus) this.trigger?.focus();
    if (this.#isOpen) this.#menu.hidePopover();
    else {
      this.#restoreTriggerIcon();
      this.#syncTrigger();
    }
  }

  #onToggle = (event: Event): void => {
    const toggle = event as ToggleEvent;
    const open = toggle.newState === 'open';
    if (!open) {
      this.ownerDocument.removeEventListener('pointerdown', this.#onDocumentPointerdown, true);
      this.#disposeAnchor?.();
      this.#disposeAnchor = null;
      this.#restoreTriggerIcon();
    } else {
      this.#setTriggerIcon(true);
    }
    this.#syncingOpen = true;
    this.open = open;
    this.#syncingOpen = false;
    this.#syncTrigger();
    this.dispatchEvent(
      new ToggleEvent('toggle', {
        oldState: toggle.oldState,
        newState: toggle.newState,
        bubbles: true,
      }),
    );
  };

  #onTriggerChange = (trigger: HTMLElement | null, previous: HTMLElement | null): void => {
    if (previous) {
      if (this.#isOpen) this.#hide(false);
      previous.removeEventListener('click', this.#onTriggerClick);
      previous.removeEventListener('keydown', this.#onTriggerKeydown);
      previous.removeEventListener('pointerdown', this.#onTriggerPointerdown, true);
      this.#restoreTriggerIcon();
      if (isKpziTrigger(previous)) {
        previous.removeAttribute('haspopup');
        previous.removeAttribute('expanded');
      } else {
        previous.removeAttribute('aria-haspopup');
        previous.removeAttribute('aria-expanded');
      }
    }
    if (trigger) {
      trigger.addEventListener('click', this.#onTriggerClick);
      trigger.addEventListener('keydown', this.#onTriggerKeydown);
      trigger.addEventListener('pointerdown', this.#onTriggerPointerdown, true);
    }
    this.#syncTrigger();
    this.#syncName();
  };

  #onTriggerClick = (): void => {
    const wasOpen = this.#openAtPointerDown || this.#isOpen;
    this.#openAtPointerDown = false;
    if (wasOpen) this.#hide(false);
    else this.#show('first');
  };

  #onTriggerPointerdown = (): void => {
    this.#openAtPointerDown = this.#isOpen;
  };

  #onTriggerKeydown = (event: KeyboardEvent): void => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    this.#show(event.key === 'ArrowDown' ? 'first' : 'last');
  };

  #onDocumentPointerdown = (event: PointerEvent): void => {
    const path = event.composedPath();
    if (path.includes(this) || (this.trigger && path.includes(this.trigger))) return;
    this.#hide(false);
  };

  #onItemClick = (event: MouseEvent): void => {
    const item = this.#itemOf(event);
    if (!item || item.disabled) return;
    const select = new CustomEvent<KpziFabMenuSelectDetail>('select', {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { item, value: item.value || item.labelText },
    });
    if (this.dispatchEvent(select)) this.#hide(true);
  };

  #onItemKeydown = (event: KeyboardEvent): void => {
    const item = this.#itemOf(event);
    if (!item || event.altKey || event.ctrlKey || event.metaKey) return;
    const items = this.#navigableItems();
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
        event.stopPropagation();
        this.#hide(true);
        return;
      case 'Tab':
        this.#hide(true);
        return;
    }
  };

  #navigableItems(): KpziFabMenuItem[] {
    return this.items.filter(
      (item) =>
        !item.hasAttribute('hidden') &&
        (typeof item.checkVisibility !== 'function' || item.checkVisibility()),
    );
  }

  #focusItem(item: KpziFabMenuItem | undefined): void {
    item?.focus();
  }

  #itemOf(event: Event): KpziFabMenuItem | undefined {
    for (const node of event.composedPath()) {
      if (node === this) return undefined;
      if (node instanceof HTMLElement && node.localName === ITEM_TAG) {
        return node.closest('kpzi-fab-menu') === this ? (node as KpziFabMenuItem) : undefined;
      }
    }
    return undefined;
  }

  #triggerDisabled(trigger: HTMLElement): boolean {
    if (trigger instanceof HTMLButtonElement) return trigger.disabled;
    return trigger.shadowRoot?.querySelector<HTMLButtonElement>('button')?.disabled ?? false;
  }

  #setTriggerIcon(open: boolean): void {
    const trigger = this.trigger;
    if (!trigger || trigger.localName !== 'kpzi-fab') return;
    const fab = trigger as HTMLElement & { icon: string };
    if (!this.#savedIcon) this.#savedIcon = { trigger, icon: fab.icon };
    if (this.#savedIcon.trigger === trigger) fab.icon = open ? 'close' : this.#savedIcon.icon;
  }

  #restoreTriggerIcon(): void {
    if (!this.#savedIcon) return;
    const { trigger, icon } = this.#savedIcon;
    if (trigger.localName === 'kpzi-fab') (trigger as HTMLElement & { icon: string }).icon = icon;
    this.#savedIcon = undefined;
  }

  #syncTrigger(): void {
    const trigger = this.trigger;
    if (!trigger) return;
    const expanded = String(this.#isOpen);
    if (isKpziTrigger(trigger)) {
      trigger.setAttribute('haspopup', 'menu');
      trigger.setAttribute('expanded', expanded);
    } else {
      trigger.setAttribute('aria-haspopup', 'menu');
      trigger.setAttribute('aria-expanded', expanded);
    }
  }

  #syncName(): void {
    const trigger = this.trigger;
    const name =
      this.label ||
      trigger?.getAttribute('aria-label') ||
      trigger?.getAttribute('label') ||
      trigger?.textContent?.replace(/\s+/g, ' ').trim();
    if (name) this.#menu.setAttribute('aria-label', name);
    else this.#menu.removeAttribute('aria-label');
  }

  protected override update(changed?: ReadonlySet<keyof typeof fabMenuProps>): void {
    if (!changed || changed.has('label')) this.#syncName();
    if (changed?.has('open') && !this.#syncingOpen && this.isConnected) {
      if (this.open && !this.#isOpen) this.#show(null);
      else if (!this.open && this.#isOpen) this.#hide(false);
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-fab-menu': KpziFabMenu;
  }
}
