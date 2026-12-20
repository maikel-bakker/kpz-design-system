import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_SWITCH_TAG } from './index';
import type { KpziSwitch } from './kpzi-switch';

/**
 * Component object for `<kpzi-switch>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 *
 * Testing Library's role queries do not reach into shadow roots, so
 * `canvas.getByRole('switch')` cannot find the input inside a `<kpzi-switch>`. Use this object:
 *
 * ```ts
 * const wifi = KpziSwitchObject.get(canvasElement, 'Wi-Fi', { user: userEvent });
 * await wifi.click();
 * await expect(wifi.isChecked).toBe(true);
 * ```
 */
export class KpziSwitchObject extends KpziComponentObject<KpziSwitch> {
  static readonly tag = KPZI_SWITCH_TAG;

  // ---- Finders ----

  /** Every `<kpzi-switch>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziSwitchObject[] {
    return [...root.querySelectorAll<KpziSwitch>(KPZI_SWITCH_TAG)].map(
      (host) => new KpziSwitchObject(host, options.user),
    );
  }

  /**
   * The one `<kpzi-switch>` in `root` whose accessible name matches `name` (exact string or
   * RegExp). Throws, listing the names found, when there is not exactly one.
   */
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziSwitchObject {
    return pickOne(
      KpziSwitchObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_SWITCH_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziSwitchObject> {
    return waitForObject(() => KpziSwitchObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziSwitch, user?: KpziUser): KpziSwitchObject {
    return new KpziSwitchObject(host, user);
  }

  // ---- Queries ----

  /** The inner native `<input type="checkbox" role="switch">`: what the user operates. */
  get input(): HTMLInputElement {
    const input = this.shadow.querySelector<HTMLInputElement>('input[type="checkbox"]');
    if (!input) throw new Error('<kpzi-switch> rendered no inner input.');
    return input;
  }

  /** The inner `<label>` row that wraps the switch and the label text. */
  get row(): HTMLLabelElement {
    const row = this.input.closest('label');
    if (!row) throw new Error('<kpzi-switch> rendered no label around its input.');
    return row;
  }

  /** The inner input's explicit ARIA role (`switch`). */
  get role(): string | null {
    return this.input.getAttribute('role');
  }

  /**
   * An explicit `aria-checked` on the inner input. Null means the browser maps the native
   * checked state to the switch's `aria-checked`, which is what KPZI relies on.
   */
  get ariaCheckedAttribute(): string | null {
    return this.input.getAttribute('aria-checked');
  }

  /** Visible label text (the default slot). */
  get text(): string {
    return normaliseText(this.host.textContent);
  }

  /** Accessible name: the `label` override when set, otherwise the visible text. */
  get accessibleName(): string {
    return normaliseText(this.input.getAttribute('aria-label')) || this.text;
  }

  /** The text the inner input is described by (`aria-describedby`): helper or error text. */
  get description(): string {
    const ids = this.input.getAttribute('aria-describedby')?.split(/\s+/) ?? [];
    return normaliseText(
      ids.map((id) => this.shadow.getElementById(id)?.textContent ?? '').join(' '),
    );
  }

  /** On or off, as the user sees it and as assistive technology gets it (`aria-checked`). */
  get isChecked(): boolean {
    return this.input.checked;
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

  /** Focus is delegated to the inner input: `isFocused` and `isFocusVisible` check it. */
  protected override get focusTarget(): Element {
    return this.input;
  }

  /** The track's resolved writing direction. */
  get direction(): 'ltr' | 'rtl' {
    return getComputedStyle(this.input).direction === 'rtl' ? 'rtl' : 'ltr';
  }

  /**
   * The physical side of the track the handle is drawn on: `left` or `right`. Off, it is the
   * inline start; on, the inline end. Read from the handle pseudo-element's resolved position, so
   * it reflects the rendered CSS. The handle moves with a transition: wait for the value.
   */
  get handleSide(): 'left' | 'right' {
    const handle = getComputedStyle(this.input, '::after');
    const centre = parseFloat(handle.left) + parseFloat(handle.width) / 2;
    return centre < this.input.clientWidth / 2 ? 'left' : 'right';
  }

  /** Which side of the switch the label text is on, physically: `left` or `right`. */
  get labelSide(): 'left' | 'right' {
    const text = this.row.querySelector('.kpzi-switch__label') ?? this.row;
    return text.getBoundingClientRect().left < this.input.getBoundingClientRect().left
      ? 'left'
      : 'right';
  }

  // ---- Actions ----

  /** Pointer click on the track. */
  async click(): Promise<void> {
    await this.user.click(this.input);
  }

  /** Pointer click on the visible label text, which toggles the switch through the `<label>`. */
  async clickLabel(): Promise<void> {
    const text = this.row.querySelector('.kpzi-switch__label');
    await this.user.click(text ?? this.row);
  }

  /** Moves keyboard focus to the switch. */
  focus(): Promise<void> {
    // user-event's Tab does not walk into shadow roots; `delegatesFocus` forwards host focus to
    // the inner input exactly as a Tab press would. Async like every other action.
    this.host.focus();
    return Promise.resolve();
  }

  /** Focuses the switch and presses Space, which toggles it. */
  async pressSpace(): Promise<void> {
    await this.focus();
    await this.user.keyboard(' ');
  }

  /** Focuses the switch and presses Enter, which does not toggle a native switch. */
  async pressEnter(): Promise<void> {
    await this.focus();
    await this.user.keyboard('{Enter}');
  }
}
