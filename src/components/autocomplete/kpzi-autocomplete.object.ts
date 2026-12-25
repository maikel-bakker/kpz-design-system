import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_AUTOCOMPLETE_TAG } from './index';
import type { KpziAutocomplete, KpziAutocompleteOption } from './kpzi-autocomplete';

/** Queries and user actions for `<kpzi-autocomplete>`; assertions stay in interaction stories. */
export class KpziAutocompleteObject extends KpziComponentObject<KpziAutocomplete> {
  static readonly tag = KPZI_AUTOCOMPLETE_TAG;

  static all(root: ParentNode, options: KpziFindOptions = {}): KpziAutocompleteObject[] {
    return [...root.querySelectorAll<KpziAutocomplete>(KPZI_AUTOCOMPLETE_TAG)].map(
      (host) => new KpziAutocompleteObject(host, options.user),
    );
  }

  static get(
    root: ParentNode,
    label: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziAutocompleteObject {
    return pickOne(
      KpziAutocompleteObject.all(root, options),
      (component) => component.label,
      label,
      `<${KPZI_AUTOCOMPLETE_TAG}>`,
    );
  }

  static find(
    root: ParentNode,
    label: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziAutocompleteObject> {
    return waitForObject(() => KpziAutocompleteObject.get(root, label, options), options.timeout);
  }

  static of(host: KpziAutocomplete, user?: KpziUser): KpziAutocompleteObject {
    return new KpziAutocompleteObject(host, user);
  }

  get input(): HTMLInputElement {
    const input = this.shadow.querySelector<HTMLInputElement>('[part="input"]');
    if (!input) throw new Error('<kpzi-autocomplete> rendered no input.');
    return input;
  }

  get toggle(): HTMLButtonElement {
    const toggle = this.shadow.querySelector<HTMLButtonElement>('[part="toggle"]');
    if (!toggle) throw new Error('<kpzi-autocomplete> rendered no options toggle.');
    return toggle;
  }

  get listbox(): HTMLElement {
    const listbox = this.shadow.querySelector<HTMLElement>('[part="listbox"]');
    if (!listbox) throw new Error('<kpzi-autocomplete> rendered no listbox.');
    return listbox;
  }

  get label(): string {
    return this.accessibleNameOf(
      this.input,
      this.shadow.querySelector('[part="label"]')?.textContent,
    );
  }

  get value(): string {
    return this.host.value;
  }

  get displayedText(): string {
    return this.input.value;
  }

  get isExpanded(): boolean {
    return this.input.getAttribute('aria-expanded') === 'true';
  }

  get isInvalid(): boolean {
    return this.input.getAttribute('aria-invalid') === 'true';
  }

  get isDisabled(): boolean {
    return this.input.disabled;
  }

  get isBusy(): boolean {
    return this.listbox.getAttribute('aria-busy') === 'true';
  }

  get activeDescendant(): string {
    return this.input.getAttribute('aria-activedescendant') ?? '';
  }

  get optionCount(): number {
    return this.listbox.querySelectorAll('[role="option"]:not(.kpzi-autocomplete__message)').length;
  }

  get activeLabel(): string {
    const id = this.activeDescendant;
    return id ? normaliseText(this.shadow.getElementById(id)?.textContent) : '';
  }

  get activeIsHighlighted(): boolean {
    const id = this.activeDescendant;
    return id ? this.shadow.getElementById(id)?.getAttribute('aria-selected') === 'true' : false;
  }

  get disabledLabels(): string[] {
    return [
      ...this.listbox.querySelectorAll<HTMLElement>('[role="option"][aria-disabled="true"]'),
    ].map((option) => normaliseText(option.textContent));
  }

  get announcement(): string {
    return normaliseText(this.shadow.querySelector('[role="status"]')?.textContent);
  }

  get liveRegionCount(): number {
    return this.shadow.querySelectorAll('[aria-live]').length;
  }

  get noResultsVisible(): boolean {
    return Boolean(this.listbox.querySelector('.kpzi-autocomplete__message'));
  }

  get outlineColor(): string {
    return getComputedStyle(this.input).borderTopColor;
  }

  get listboxInlineStartOffset(): number {
    const field = this.shadow.querySelector('.kpzi-autocomplete')!.getBoundingClientRect();
    const listbox = this.listbox.getBoundingClientRect();
    return getComputedStyle(this.host).direction === 'rtl'
      ? field.right - listbox.right
      : listbox.left - field.left;
  }

  get formValue(): FormDataEntryValue | null {
    return this.host.form ? new FormData(this.host.form).get(this.host.name) : null;
  }

  protected override get focusTarget(): Element {
    return this.input;
  }

  async type(text: string): Promise<void> {
    await this.user.type(this.input, text);
  }

  async clear(): Promise<void> {
    this.host.focus();
    await this.user.keyboard('{ControlOrMeta>}a{/ControlOrMeta}{Backspace}');
  }

  async press(key: string): Promise<void> {
    this.host.focus();
    await this.user.keyboard(key);
  }

  async openOptions(): Promise<void> {
    await this.user.click(this.toggle);
  }

  async choose(index = 0): Promise<void> {
    const option = this.listbox.querySelectorAll<HTMLElement>('[role="option"]')[index];
    if (!option) throw new Error(`No autocomplete option at index ${index}.`);
    await this.user.click(option);
  }

  focus(): Promise<void> {
    this.host.focus();
    return Promise.resolve();
  }

  supply(options: readonly KpziAutocompleteOption[]): void {
    this.host.options = options;
  }
}
