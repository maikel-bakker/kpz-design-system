import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_CHECKBOX_TAG } from './index';
import type { KpziCheckbox } from './kpzi-checkbox';

/**
 * Component object for `<kpzi-checkbox>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 *
 * Testing Library's role queries do not reach into shadow roots, so
 * `canvas.getByRole('checkbox')` cannot find the box inside a `<kpzi-checkbox>`. Use this object:
 *
 * ```ts
 * const terms = KpziCheckboxObject.get(canvasElement, 'I accept the terms', { user: userEvent });
 * await terms.click();
 * await expect(terms.isChecked).toBe(true);
 * ```
 */
export class KpziCheckboxObject extends KpziComponentObject<KpziCheckbox> {
  static readonly tag = KPZI_CHECKBOX_TAG;

  // ---- Finders ----

  /** Every `<kpzi-checkbox>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziCheckboxObject[] {
    return [...root.querySelectorAll<KpziCheckbox>(KPZI_CHECKBOX_TAG)].map(
      (host) => new KpziCheckboxObject(host, options.user),
    );
  }

  /**
   * The one `<kpzi-checkbox>` in `root` whose accessible name matches `name` (exact string or
   * RegExp). Throws, listing the names found, when there is not exactly one.
   */
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziCheckboxObject {
    return pickOne(
      KpziCheckboxObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_CHECKBOX_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziCheckboxObject> {
    return waitForObject(() => KpziCheckboxObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziCheckbox, user?: KpziUser): KpziCheckboxObject {
    return new KpziCheckboxObject(host, user);
  }

  // ---- Queries ----

  /** The inner native `<input type="checkbox">`: what a pointer or keyboard user operates. */
  get input(): HTMLInputElement {
    const input = this.shadow.querySelector<HTMLInputElement>('input[type="checkbox"]');
    if (!input) throw new Error('<kpzi-checkbox> rendered no inner checkbox.');
    return input;
  }

  /** The inner `<label>` row that wraps the box and the label text. */
  get row(): HTMLLabelElement {
    const row = this.input.closest('label');
    if (!row) throw new Error('<kpzi-checkbox> rendered no label around its checkbox.');
    return row;
  }

  /** Visible label text (the default slot). */
  get text(): string {
    return normaliseText(this.host.textContent);
  }

  /** Accessible name: the `label` override when set, otherwise the visible text. */
  get accessibleName(): string {
    return normaliseText(this.input.getAttribute('aria-label')) || this.text;
  }

  /** The text the inner checkbox is described by (`aria-describedby`): helper or error text. */
  get description(): string {
    const ids = this.input.getAttribute('aria-describedby')?.split(/\s+/) ?? [];
    return normaliseText(
      ids.map((id) => this.shadow.getElementById(id)?.textContent ?? '').join(' '),
    );
  }

  /** The checked state the user sees on the box. */
  get isChecked(): boolean {
    return this.input.checked;
  }

  /** Mixed state (dash), as exposed to assistive technology. */
  get isIndeterminate(): boolean {
    return this.input.indeterminate;
  }

  /** Disabled by its own `disabled` attribute or by a disabled ancestor `<fieldset>`. */
  get isDisabled(): boolean {
    return this.input.disabled;
  }

  get isRequired(): boolean {
    return this.input.required;
  }

  /** Marked invalid to assistive technology (`aria-invalid="true"`, from an `error`). */
  get isInvalid(): boolean {
    return this.input.getAttribute('aria-invalid') === 'true';
  }

  /** The host's validity, as the form sees it. */
  get validity(): ValidityState {
    return this.host.validity;
  }

  get validationMessage(): string {
    return this.host.validationMessage;
  }

  /** The form owner. */
  get form(): HTMLFormElement | null {
    return this.host.form;
  }

  /** Computed fill of the box (`background-color`): the selected colour when checked. */
  get boxColor(): string {
    return getComputedStyle(this.input).backgroundColor;
  }

  /** Computed host outline style, for testing external state selectors. */
  get hostOutlineStyle(): string {
    return getComputedStyle(this.host).outlineStyle;
  }

  /** Focus is delegated to the inner input: `isFocused` and `isFocusVisible` check it. */
  protected override get focusTarget(): Element {
    return this.input;
  }

  // ---- Actions ----

  /** Pointer click on the box. */
  async click(): Promise<void> {
    await this.user.click(this.input);
  }

  /** Pointer click on the visible label text, which toggles the box through the `<label>`. */
  async clickLabel(): Promise<void> {
    const text = this.row.querySelector('.kpzi-checkbox__label');
    await this.user.click(text ?? this.row);
  }

  /** Moves keyboard focus to the box. */
  focus(): Promise<void> {
    // user-event's Tab does not walk into shadow roots; `delegatesFocus` forwards host focus to
    // the inner input exactly as a Tab press would. Async like every other action.
    this.host.focus();
    return Promise.resolve();
  }

  /** Focuses the box and presses Space, which toggles a native checkbox. */
  async pressSpace(): Promise<void> {
    await this.focus();
    await this.user.keyboard(' ');
  }
}
