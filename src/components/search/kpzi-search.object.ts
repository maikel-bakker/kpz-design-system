import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_SEARCH_TAG } from './index';
import type { KpziSearch, KpziSearchSuggestion } from './kpzi-search';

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
  get back(): HTMLButtonElement {
    const button = this.shadow.querySelector<HTMLButtonElement>('.kpzi-search__back');
    if (!button) throw new Error('<kpzi-search> rendered no full-screen back button.');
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
  get view(): string {
    return this.host.view;
  }
  get isViewOpen(): boolean {
    return this.host.open && Boolean(this.shadow.querySelector('dialog[open]'));
  }
  get viewBounds(): DOMRect {
    const dialog = this.shadow.querySelector<HTMLDialogElement>('.kpzi-search__view');
    if (!dialog) throw new Error('<kpzi-search> rendered no full-screen view.');
    return dialog.getBoundingClientRect();
  }
  get activeDescendant(): string {
    return this.input.getAttribute('aria-activedescendant') ?? '';
  }
  get suggestionCount(): number {
    return this.shadow.querySelectorAll('[role="option"]').length;
  }
  get suggestions(): readonly KpziSearchSuggestion[] {
    return this.host.suggestions;
  }
  /** The label of the active suggestion (the one `aria-activedescendant` points at), or ''. */
  get activeLabel(): string {
    const id = this.activeDescendant;
    return id ? normaliseText(this.shadow.getElementById(id)?.textContent) : '';
  }
  /** Whether the active suggestion is also the one drawn highlighted. */
  get activeIsHighlighted(): boolean {
    const id = this.activeDescendant;
    const option = id ? this.shadow.getElementById(id) : null;
    return option?.getAttribute('aria-selected') === 'true';
  }
  /** Labels of the suggestions exposed as disabled. */
  get disabledLabels(): string[] {
    return [...this.shadow.querySelectorAll('[role="option"][aria-disabled="true"]')].map((o) =>
      normaliseText(o.textContent),
    );
  }
  /** What the polite live region currently says. */
  get announcement(): string {
    return normaliseText(this.shadow.querySelector('[role="status"]')?.textContent);
  }
  /** Live regions in the component (there must be exactly one). */
  get liveRegionCount(): number {
    return this.shadow.querySelectorAll('[aria-live]').length;
  }
  /** The listbox's width minus the bar's, in px. */
  get listboxWidthDifference(): number {
    const bar = this.shadow.querySelector('.kpzi-search')!.getBoundingClientRect();
    return this.shadow.querySelector('[role="listbox"]')!.getBoundingClientRect().width - bar.width;
  }
  /** The listbox's inline-start edge minus the bar's, in px, in the writing direction. */
  get listboxInlineStartOffset(): number {
    const bar = this.shadow.querySelector('.kpzi-search')!.getBoundingClientRect();
    const listbox = this.shadow.querySelector('[role="listbox"]')!.getBoundingClientRect();
    return getComputedStyle(this.host).direction === 'rtl'
      ? bar.right - listbox.right
      : listbox.left - bar.left;
  }
  get renderedBarColor(): string {
    return getComputedStyle(this.input).color;
  }
  /** Supplies results, as the app does when its fetch for the current query returns. */
  supply(suggestions: readonly KpziSearchSuggestion[]): void {
    this.host.suggestions = suggestions;
  }
  /** Waits past the announcement's quiet period. */
  async settle(ms = 400): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
  resetForm(): void {
    this.host.form?.reset();
  }
  protected override get focusTarget(): Element {
    return this.input;
  }
  async type(text: string): Promise<void> {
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
    const option = this.shadow.querySelectorAll<HTMLElement>('[role="option"]')[index];
    if (!option) throw new Error(`No search suggestion at index ${index}.`);
    await this.user.click(option);
  }
  async clickClear(): Promise<void> {
    await this.user.click(this.clear);
  }
  async click(): Promise<void> {
    await this.user.click(this.input);
  }
  async clickBack(): Promise<void> {
    await this.user.click(this.back);
  }
}
