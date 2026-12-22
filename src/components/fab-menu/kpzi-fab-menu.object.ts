import {
  KpziComponentObject,
  deepActiveElement,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_FAB_MENU_TAG } from './index';
import type { KpziFabMenu } from './kpzi-fab-menu';
import type { KpziFabMenuItem } from './kpzi-fab-menu-item';

interface KpziRect {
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

/** Queries and real user actions for `<kpzi-fab-menu>` and its items. */
export class KpziFabMenuObject extends KpziComponentObject<KpziFabMenu> {
  static readonly tag = KPZI_FAB_MENU_TAG;

  static all(root: ParentNode, options: KpziFindOptions = {}): KpziFabMenuObject[] {
    return [...root.querySelectorAll<KpziFabMenu>(KPZI_FAB_MENU_TAG)].map(
      (host) => new KpziFabMenuObject(host, options.user),
    );
  }

  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziFabMenuObject {
    return pickOne(
      KpziFabMenuObject.all(root, options),
      (menu) => menu.accessibleName,
      name,
      `<${KPZI_FAB_MENU_TAG}>`,
    );
  }

  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziFabMenuObject> {
    return waitForObject(() => KpziFabMenuObject.get(root, name, options), options.timeout);
  }

  static of(host: KpziFabMenu, user?: KpziUser): KpziFabMenuObject {
    return new KpziFabMenuObject(host, user);
  }

  get menu(): HTMLElement {
    const menu = this.shadow.querySelector<HTMLElement>('[role="menu"]');
    if (!menu) throw new Error('<kpzi-fab-menu> rendered no menu.');
    return menu;
  }

  get trigger(): HTMLElement {
    const trigger = this.host.trigger;
    if (!trigger) throw new Error('<kpzi-fab-menu> has no trigger.');
    return trigger;
  }

  get triggerButton(): HTMLButtonElement {
    const button = this.trigger.shadowRoot?.querySelector<HTMLButtonElement>('button');
    if (!button) throw new Error('<kpzi-fab-menu> trigger rendered no native button.');
    return button;
  }

  get accessibleName(): string {
    return normaliseText(this.menu.getAttribute('aria-label'));
  }

  get triggerName(): string {
    return normaliseText(this.triggerButton.getAttribute('aria-label'));
  }

  get triggerExpanded(): string | null {
    return this.triggerButton.getAttribute('aria-expanded');
  }

  get triggerHasPopup(): string | null {
    return this.triggerButton.getAttribute('aria-haspopup');
  }

  get role(): string | null {
    return this.menu.getAttribute('role');
  }

  get isOpen(): boolean {
    return this.menu.matches(':popover-open');
  }

  get items(): KpziFabMenuItem[] {
    return this.host.items;
  }

  get itemNames(): string[] {
    return this.items.map((item) => item.labelText);
  }

  itemRole(name: string): string | null {
    return this.itemButton(name).getAttribute('role');
  }

  itemDisabled(name: string): boolean {
    return this.itemButton(name).getAttribute('aria-disabled') === 'true';
  }

  get focusedItem(): string | undefined {
    const active = deepActiveElement(this.host.ownerDocument);
    return this.items.find((item) => item.shadowRoot?.activeElement === active)?.labelText;
  }

  get isItemFocusVisible(): boolean {
    const active = deepActiveElement(this.host.ownerDocument);
    return active !== null && this.items.some((item) => item.shadowRoot?.activeElement === active)
      ? active.matches(':focus-visible')
      : false;
  }

  get direction(): string {
    return getComputedStyle(this.menu).direction;
  }

  get menuRect(): KpziRect {
    return rectOf(this.menu);
  }

  get triggerRect(): KpziRect {
    return rectOf(this.trigger);
  }

  get alignedAtInlineEnd(): boolean {
    const menu = this.menuRect;
    const trigger = this.triggerRect;
    return this.direction === 'rtl'
      ? Math.abs(menu.left - trigger.left) < 3
      : Math.abs(menu.right - trigger.right) < 3;
  }

  get iconBackgroundColor(): string {
    const icon = this.items[0]?.shadowRoot?.querySelector<HTMLElement>('.kpzi-fab-menu__icon');
    if (!icon) throw new Error('<kpzi-fab-menu-item> rendered no icon.');
    return getComputedStyle(icon).backgroundColor;
  }

  get firstItemHeight(): number {
    const item = this.itemButton(this.itemNames[0]);
    return item.getBoundingClientRect().height;
  }

  get transitionDuration(): string {
    return getComputedStyle(this.menu).transitionDuration;
  }

  get reducedMotionTransitionDuration(): string | undefined {
    for (const sheet of this.shadow.adoptedStyleSheets) {
      for (const rule of sheet.cssRules) {
        if (!(rule instanceof CSSMediaRule)) continue;
        if (!rule.conditionText.includes('prefers-reduced-motion: reduce')) continue;
        for (const inner of rule.cssRules) {
          if (
            inner instanceof CSSStyleRule &&
            inner.selectorText.includes(':popover-open') &&
            inner.selectorText.includes('.kpzi-fab-menu')
          ) {
            return inner.style.getPropertyValue('transition-duration');
          }
        }
      }
    }
    return undefined;
  }

  protected override get focusTarget(): Element {
    return this.triggerButton;
  }

  async clickTrigger(): Promise<void> {
    await this.user.click(this.triggerButton);
  }

  focusTrigger(): Promise<void> {
    this.trigger.focus();
    return Promise.resolve();
  }

  async press(key: string): Promise<void> {
    await this.user.keyboard(key);
  }

  async clickItem(name: string): Promise<void> {
    await this.user.click(this.itemButton(name));
  }

  focusItem(name: string): Promise<void> {
    this.item(name).focus();
    return Promise.resolve();
  }

  item(name: string): KpziFabMenuItem {
    const matches = this.items.filter((item) => item.labelText === name);
    if (matches.length !== 1) {
      throw new Error(
        `Expected one FAB menu item named "${name}", found ${matches.length}: ${this.itemNames.join(', ') || 'none'}.`,
      );
    }
    return matches[0];
  }

  itemButton(name: string): HTMLButtonElement {
    const button = this.item(name).shadowRoot?.querySelector<HTMLButtonElement>('button');
    if (!button) throw new Error(`<kpzi-fab-menu-item> "${name}" rendered no button.`);
    return button;
  }
}
