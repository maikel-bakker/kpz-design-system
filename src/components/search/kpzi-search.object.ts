import {
  KpziComponentObject,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_SEARCH_TAG } from './index';
import type { KpziSearch } from './kpzi-search';

export class KpziSearchObject extends KpziComponentObject<KpziSearch> {
  static readonly tag = KPZI_SEARCH_TAG;
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziSearchObject[] {
    return [...root.querySelectorAll<KpziSearch>(KPZI_SEARCH_TAG)].map(
      (host) => new KpziSearchObject(host, options.user),
    );
  }
  static get(
    root: ParentNode,
    label: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziSearchObject {
    return pickOne(
      KpziSearchObject.all(root, options),
      (o) => o.label,
      label,
      `<${KPZI_SEARCH_TAG}>`,
    );
  }
  static find(
    root: ParentNode,
    label: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziSearchObject> {
    return waitForObject(() => KpziSearchObject.get(root, label, options), options.timeout);
  }
  static of(host: KpziSearch, user?: KpziUser): KpziSearchObject {
    return new KpziSearchObject(host, user);
  }
  get input(): HTMLInputElement {
    const input = this.shadow.querySelector<HTMLInputElement>('input');
    if (!input) throw new Error('<kpzi-search> rendered no input.');
    return input;
  }
  get clear(): HTMLButtonElement {
    const button = this.shadow.querySelector<HTMLButtonElement>('.kpzi-search__clear');
    if (!button) throw new Error('<kpzi-search> rendered no clear button.');
    return button;
  }
  get label(): string {
    return this.input.getAttribute('aria-label') ?? '';
  }
  get value(): string {
    return this.input.value;
  }
  get isFocused(): boolean {
    return this.input === this.shadow.activeElement || this.host === document.activeElement;
  }
  get isDisabled(): boolean {
    return this.input.disabled;
  }
  get isExpanded(): boolean {
    return this.input.getAttribute('aria-expanded') === 'true';
  }
  get activeDescendant(): string {
    return this.input.getAttribute('aria-activedescendant') ?? '';
  }
  get suggestionCount(): number {
    return this.shadow.querySelectorAll('[role="option"]').length;
  }
  get suggestions(): readonly { value: string; label: string }[] {
    return this.host.suggestions;
  }
  get renderedBarColor(): string {
    return getComputedStyle(this.input).color;
  }
  protected override get focusTarget(): Element {
    return this.input;
  }
  async type(text: string): Promise<void> {
    await this.focus();
    await this.user.type(this.input, text);
  }
  focus(): Promise<void> {
    this.host.focus();
    return Promise.resolve();
  }
  async press(key: string): Promise<void> {
    await this.focus();
    await this.user.keyboard(key);
  }
  async choose(index = 0): Promise<void> {
    const option = this.shadow.querySelectorAll<HTMLButtonElement>('[role="option"]')[index];
    if (!option) throw new Error(`No search suggestion at index ${index}.`);
    await this.user.click(option);
  }
  async clickClear(): Promise<void> {
    await this.user.click(this.clear);
  }
}
