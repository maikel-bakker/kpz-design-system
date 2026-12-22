import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_MENU_ITEM_TAG, KPZI_MENU_TAG } from './index';
import type { KpziMenu } from './kpzi-menu';
import type { KpziMenuItem } from './kpzi-menu-item';

/**
 * The element focus is really on: `document.activeElement` stops at a shadow host, so follow
 * `shadowRoot.activeElement` down to the focused control.
 */
function deepActiveElement(root: Document | ShadowRoot = document): Element | null {
  let active = root.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

/** The rectangle of an element, rounded to whole pixels for comparisons. */
export interface KpziRect {
  readonly top: number;
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
}

const rectOf = (element: Element): KpziRect => {
  const rect = element.getBoundingClientRect();
  return {
    top: Math.round(rect.top),
    bottom: Math.round(rect.bottom),
    left: Math.round(rect.left),
    right: Math.round(rect.right),
  };
};

/**
 * Component object for `<kpzi-menu>` and its `<kpzi-menu-item>` children (see
 * `src/testing/kpzi-component-object.ts` and `.agents/skills/interaction-testing/SKILL.md`).
 * Queries and actions only; no assertions. Items are addressed by their label text.
 *
 * The menu is found by its accessible name: its `label`, or its trigger's name.
 */
export class KpziMenuObject extends KpziComponentObject<KpziMenu> {
  static readonly tag = KPZI_MENU_TAG;

  // ---- Finders ----

  /** Every `<kpzi-menu>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziMenuObject[] {
    return [...root.querySelectorAll<KpziMenu>(KPZI_MENU_TAG)].map(
      (host) => new KpziMenuObject(host, options.user),
    );
  }

  /** The one menu in `root` with this accessible name. Throws when there is not exactly one. */
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziMenuObject {
    return pickOne(
      KpziMenuObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_MENU_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear and be upgraded. */
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziMenuObject> {
    return waitForObject(() => KpziMenuObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziMenu, user?: KpziUser): KpziMenuObject {
    return new KpziMenuObject(host, user);
  }

  // ---- Queries: the menu ----

  /** The `<div role="menu">` container in the shadow root. */
  get menu(): HTMLElement {
    const menu = this.shadow.querySelector<HTMLElement>('.kpzi-menu');
    if (!menu) throw new Error('<kpzi-menu> rendered no menu container.');
    return menu;
  }

  /** The menu's accessible name (its `aria-label`): `label`, or the trigger's name. */
  get accessibleName(): string {
    const trigger = this.host.trigger;
    return normaliseText(
      this.menu.getAttribute('aria-label') ||
        this.host.label ||
        trigger?.getAttribute('aria-label') ||
        trigger?.getAttribute('label') ||
        trigger?.textContent,
    );
  }

  /** The container's role (`menu`). */
  get role(): string | null {
    return this.menu.getAttribute('role');
  }

  /** True while the menu is shown in the top layer. */
  get isOpen(): boolean {
    return this.host.matches(':popover-open') || this.menu.matches(':popover-open');
  }

  /** How the trigger was found: `wrap` (slotted) or `for`. */
  get triggerMode(): 'wrap' | 'for' {
    return this.host.hasAttribute('popover') ? 'for' : 'wrap';
  }

  /** The container's position on screen. */
  get menuRect(): KpziRect {
    return rectOf(this.menu);
  }

  /** The text direction the menu lays out in. */
  get direction(): string {
    return getComputedStyle(this.menu).direction;
  }

  // ---- Queries: the trigger ----

  /** The trigger element (a native button, `<kpzi-button>` or `<kpzi-icon-button>`). */
  get trigger(): HTMLElement {
    const trigger = this.host.trigger;
    if (!trigger) throw new Error('<kpzi-menu> has no trigger.');
    return trigger;
  }

  /** The trigger's `aria-expanded`. */
  get triggerExpanded(): string | null {
    return (this.trigger.shadowRoot?.querySelector('button') ?? this.trigger).getAttribute(
      'aria-expanded',
    );
  }

  /** The trigger's `aria-haspopup`. */
  get triggerHasPopup(): string | null {
    return (this.trigger.shadowRoot?.querySelector('button') ?? this.trigger).getAttribute(
      'aria-haspopup',
    );
  }

  /** The trigger's `aria-controls`. */
  get triggerControls(): string | null {
    return (this.trigger.shadowRoot?.querySelector('button') ?? this.trigger).getAttribute(
      'aria-controls',
    );
  }

  /** The trigger's position on screen. */
  get triggerRect(): KpziRect {
    return rectOf(this.trigger);
  }

  /** True when focus is on the trigger (or the control inside a KPZI button trigger). */
  get isTriggerFocused(): boolean {
    const active = deepActiveElement();
    const trigger = this.trigger;
    return active === trigger || (active !== null && trigger.shadowRoot?.contains(active) === true);
  }

  // ---- Queries: items ----

  /** The menu's items, in order. */
  get items(): KpziMenuItem[] {
    return this.host.items;
  }

  /** The label text of every item, in order. */
  get itemNames(): string[] {
    return this.items.map((item) => item.labelText);
  }

  /** The one item with this label. */
  item(name: string | RegExp): KpziMenuItem {
    return pickOne(this.items, (item) => item.labelText, name, `<${KPZI_MENU_ITEM_TAG}>`);
  }

  /** The native button inside an item: what the user hits and what takes focus. */
  itemButton(name: string | RegExp): HTMLButtonElement {
    const button = this.item(name).shadowRoot?.querySelector<HTMLButtonElement>('button');
    if (!button) throw new Error(`<${KPZI_MENU_ITEM_TAG}> "${String(name)}" rendered no button.`);
    return button;
  }

  /** The role of an item's button (`menuitem`, `menuitemcheckbox` or `menuitemradio`). */
  itemRole(name: string | RegExp): string | null {
    return this.itemButton(name).getAttribute('role');
  }

  /** An item's `aria-checked`, or `null` for actions. */
  itemChecked(name: string | RegExp): string | null {
    return this.itemButton(name).getAttribute('aria-checked');
  }

  /** True when an item is disabled: `aria-disabled="true"` on its button, which stays focusable. */
  itemDisabled(name: string | RegExp): boolean {
    return this.itemButton(name).getAttribute('aria-disabled') === 'true';
  }

  /** True when an item's button shows the checkmark (a painted `::before`). */
  itemShowsCheck(name: string | RegExp): boolean {
    const style = getComputedStyle(this.itemButton(name), '::before');
    return style.content !== 'none' && style.clipPath !== 'none';
  }

  /** The label of the item that has focus, or `null` when focus is not on an item. */
  get focusedItem(): string | null {
    const active = deepActiveElement();
    const item = this.items.find((candidate) => candidate.shadowRoot?.contains(active) === true);
    return item ? item.labelText : null;
  }

  /** True when the focused item shows the keyboard focus ring (`:focus-visible`). */
  get isItemFocusVisible(): boolean {
    const active = deepActiveElement();
    return active instanceof HTMLButtonElement && active.matches(':focus-visible');
  }

  /** True while focus is anywhere in the menu: an item, or the container. */
  get containsFocus(): boolean {
    const active = deepActiveElement();
    return active !== null && (this.host.contains(active) || this.focusedItem !== null);
  }

  // ---- Actions ----

  /** Pointer click on the trigger (the inner control of a KPZI button), as a user does. */
  /**
   * Moves the current trigger into the menu as `slot="trigger"`, as an app switching from `for` to
   * wrapping would. Waits for the slot to report it.
   */
  async wrapTrigger(): Promise<void> {
    const trigger = this.trigger;
    trigger.slot = 'trigger';
    this.host.prepend(trigger);
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }

  /** Changes the externally associated trigger, as an application can. */
  useTrigger(id: string): void {
    this.host.setAttribute('for', id);
  }

  /** Reads the native control of a formerly associated trigger. */
  triggerStateOf(id: string): [string | null, string | null] {
    const trigger = this.host.ownerDocument.getElementById(id);
    const control = trigger?.shadowRoot?.querySelector('button') ?? trigger;
    return [
      control?.getAttribute('aria-expanded') ?? null,
      control?.getAttribute('aria-haspopup') ?? null,
    ];
  }

  disconnectAndReconnect(): [string | null, string | null] {
    const parent = this.host.parentNode;
    const next = this.host.nextSibling;
    const trigger = this.trigger;
    this.host.remove();
    const control = trigger.shadowRoot?.querySelector('button') ?? trigger;
    const state: [string | null, string | null] = [
      control.getAttribute('aria-expanded'),
      control.getAttribute('aria-haspopup'),
    ];
    parent?.insertBefore(this.host, next);
    return state;
  }

  async clickTrigger(): Promise<void> {
    const trigger = this.trigger;
    const control = trigger.shadowRoot?.querySelector('button') ?? trigger;
    await this.user.click(control);
  }

  /** Moves keyboard focus to the trigger without opening the menu. */
  focusTrigger(): Promise<void> {
    // user-event's Tab does not walk into shadow roots or past the story's other controls; focus
    // the trigger directly (a KPZI button delegates focus to its inner button, as Tab would).
    this.trigger.focus();
    return Promise.resolve();
  }

  /** Presses keys where focus is, in user-event's syntax: `{ArrowDown}`, `{Escape}`, `a`. */
  async press(keys: string): Promise<void> {
    await this.user.keyboard(keys);
  }

  /** Presses Tab where focus is. */
  async tab(options?: { shift?: boolean }): Promise<void> {
    await this.user.tab(options);
  }

  /** Pointer click on an item's button. */
  async clickItem(name: string | RegExp): Promise<void> {
    await this.user.click(this.itemButton(name));
  }

  /** Pointer press near the top-start corner of the viewport, outside the menu and trigger. */
  async clickOutside(): Promise<void> {
    await this.user.pointer({
      keys: '[MouseLeft]',
      target: document.body,
      coords: { clientX: 2, clientY: 2 },
    });
  }

  // ---- Waits ----

  /** Waits until the menu is open. */
  waitForOpen(timeout?: number): Promise<void> {
    return waitForObject(() => {
      if (!this.isOpen) throw new Error('<kpzi-menu> is not open.');
    }, timeout);
  }

  /** Waits until the menu is closed. */
  waitForClosed(timeout?: number): Promise<void> {
    return waitForObject(() => {
      if (this.isOpen) throw new Error('<kpzi-menu> is still open.');
    }, timeout);
  }
}
