import {
  KpziComponentObject,
  deepActiveElement,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_SPLIT_BUTTON_TAG } from './index';
import type { KpziButton } from '../button/kpzi-button';
import type { KpziMenu } from '../menu/kpzi-menu';
import type { KpziSplitButton } from './kpzi-split-button';

/**
 * Component object for `<kpzi-split-button>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 */
export class KpziSplitButtonObject extends KpziComponentObject<KpziSplitButton> {
  static readonly tag = KPZI_SPLIT_BUTTON_TAG;

  static all(root: ParentNode, options: KpziFindOptions = {}): KpziSplitButtonObject[] {
    return [...root.querySelectorAll<KpziSplitButton>(KPZI_SPLIT_BUTTON_TAG)].map(
      (host) => new KpziSplitButtonObject(host, options.user),
    );
  }

  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziSplitButtonObject {
    return pickOne(
      KpziSplitButtonObject.all(root, options),
      (object) => object.primaryName,
      name,
      `<${KPZI_SPLIT_BUTTON_TAG}>`,
    );
  }

  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziSplitButtonObject> {
    return waitForObject(() => KpziSplitButtonObject.get(root, name, options), options.timeout);
  }

  static of(host: KpziSplitButton, user?: KpziUser): KpziSplitButtonObject {
    return new KpziSplitButtonObject(host, user);
  }

  get primary(): KpziButton {
    const button = this.shadow.querySelector<KpziButton>('.kpzi-split-button__primary');
    if (!button) throw new Error('<kpzi-split-button> rendered no primary button.');
    return button;
  }

  get menu(): KpziMenu {
    const menu = this.shadow.querySelector<KpziMenu>('kpzi-menu');
    if (!menu) throw new Error('<kpzi-split-button> rendered no menu.');
    return menu;
  }

  get primaryControl(): HTMLButtonElement {
    const button = this.primary.shadowRoot?.querySelector<HTMLButtonElement>('button');
    if (!button) throw new Error('<kpzi-split-button> rendered no primary control.');
    return button;
  }

  get menuButton(): HTMLElement {
    const trigger = this.menu.trigger;
    if (!trigger) throw new Error('<kpzi-split-button> rendered no menu trigger.');
    return trigger;
  }

  get menuButtonControl(): HTMLButtonElement {
    const button = this.menuButton.shadowRoot?.querySelector<HTMLButtonElement>('button');
    if (!button) throw new Error('<kpzi-split-button> rendered no menu button control.');
    return button;
  }

  get primaryName(): string {
    return normaliseText(
      this.primaryControl.getAttribute('aria-label') || this.primary.textContent,
    );
  }

  get menuButtonName(): string {
    return normaliseText(this.menuButtonControl.getAttribute('aria-label'));
  }

  get isDisabled(): boolean {
    return this.primaryControl.disabled && this.menuButtonControl.disabled;
  }

  get isMenuOpen(): boolean {
    return this.menu.open;
  }

  get menuExpanded(): string | null {
    return this.menuButtonControl.getAttribute('aria-expanded');
  }

  get menuHasPopup(): string | null {
    return this.menuButtonControl.getAttribute('aria-haspopup');
  }

  get menuItemNames(): string[] {
    return this.menu.items.map((item) => item.labelText);
  }

  get focusedMenuItemName(): string | null {
    const active = this.focusedElement;
    const item = this.menu.items.find((candidate) => candidate.shadowRoot?.contains(active));
    return item?.labelText ?? null;
  }

  get primaryColor(): string {
    return getComputedStyle(this.primaryControl).backgroundColor;
  }

  get menuButtonColor(): string {
    return getComputedStyle(this.menuButtonControl).backgroundColor;
  }

  get primaryJoinRadius(): string {
    const style = getComputedStyle(this.primaryControl);
    return this.direction === 'rtl' ? style.borderTopLeftRadius : style.borderTopRightRadius;
  }

  get menuJoinRadius(): string {
    const style = getComputedStyle(this.menuButtonControl);
    return this.direction === 'rtl' ? style.borderTopRightRadius : style.borderTopLeftRadius;
  }

  get direction(): string {
    return getComputedStyle(this.shadow.querySelector('.kpzi-split-button')!).direction;
  }

  get primaryRect(): DOMRect {
    return this.primaryControl.getBoundingClientRect();
  }

  get menuButtonRect(): DOMRect {
    return this.menuButtonControl.getBoundingClientRect();
  }

  focusPrimary(): void {
    this.primary.focus();
  }

  async pressPrimary(keys: string): Promise<void> {
    await this.user.keyboard(keys);
  }

  protected override get focusTarget(): Element {
    return this.primaryControl;
  }

  get isMenuButtonFocused(): boolean {
    return deepActiveElement(this.host.ownerDocument) === this.menuButtonControl;
  }

  async clickPrimary(): Promise<void> {
    await this.user.click(this.primaryControl);
  }

  async clickMenuButton(): Promise<void> {
    await this.user.click(this.menuButtonControl);
  }

  async clickMenuItem(name: string): Promise<void> {
    const item = this.menu.items.find((candidate) => candidate.labelText === name);
    const button = item?.shadowRoot?.querySelector<HTMLButtonElement>('button');
    if (!button) throw new Error(`<kpzi-split-button> has no menu item named "${name}".`);
    await this.user.click(button);
  }

  listenForPrimaryClick(listener: EventListener): void {
    this.primary.addEventListener('click', listener);
  }

  listenForMenuSelect(listener: EventListener): void {
    this.host.addEventListener('select', listener);
  }

  focusMenuButton(): void {
    this.menuButton.focus();
  }

  async pressKey(keys: string): Promise<void> {
    await this.user.keyboard(keys);
  }

  waitForMenuOpen(timeout?: number): Promise<void> {
    return waitForObject(() => {
      if (!this.isMenuOpen) throw new Error('<kpzi-split-button> menu is not open.');
    }, timeout);
  }

  waitForMenuClosed(timeout?: number): Promise<void> {
    return waitForObject(() => {
      if (this.isMenuOpen) throw new Error('<kpzi-split-button> menu is still open.');
    }, timeout);
  }
}
