import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_RADIO_TAG } from './index';
import type { KpziRadio } from './kpzi-radio';

/**
 * Component object for `<kpzi-radio>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 * Usually reached through its group: `KpziRadioGroupObject.radio(name)`.
 *
 * Testing Library's role queries do not reach into shadow roots, so
 * `canvas.getByRole('radio')` cannot find the circle inside a `<kpzi-radio>`. Use this object:
 *
 * ```ts
 * const medium = KpziRadioObject.get(canvasElement, 'Medium', { user: userEvent });
 * await medium.click();
 * await expect(medium.isChecked).toBe(true);
 * ```
 */
export class KpziRadioObject extends KpziComponentObject<KpziRadio> {
  static readonly tag = KPZI_RADIO_TAG;

  // ---- Finders ----

  /** Every `<kpzi-radio>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziRadioObject[] {
    return [...root.querySelectorAll<KpziRadio>(KPZI_RADIO_TAG)].map(
      (host) => new KpziRadioObject(host, options.user),
    );
  }

  /**
   * The one `<kpzi-radio>` in `root` whose accessible name matches `name` (exact string or
   * RegExp). Throws, listing the names found, when there is not exactly one.
   */
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziRadioObject {
    return pickOne(
      KpziRadioObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_RADIO_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziRadioObject> {
    return waitForObject(() => KpziRadioObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziRadio, user?: KpziUser): KpziRadioObject {
    return new KpziRadioObject(host, user);
  }

  // ---- Queries ----

  /** The inner native `<input type="radio">`: what a pointer or keyboard user operates. */
  get input(): HTMLInputElement {
    const input = this.shadow.querySelector<HTMLInputElement>('input[type="radio"]');
    if (!input) throw new Error('<kpzi-radio> rendered no inner radio.');
    return input;
  }

  /** The inner `<label>` row that wraps the circle and the label text. */
  get row(): HTMLLabelElement {
    const row = this.input.closest('label');
    if (!row) throw new Error('<kpzi-radio> rendered no label around its radio.');
    return row;
  }

  /** Visible label text (the default slot). */
  get text(): string {
    return normaliseText(this.host.textContent);
  }

  /** Accessible name: the visible text, through the wrapping `<label>`. */
  get accessibleName(): string {
    return this.accessibleNameOf(this.input, this.text);
  }

  /** The selected state the user sees and assistive technology reads. */
  get isChecked(): boolean {
    return this.input.checked;
  }

  /** Disabled by its own `disabled` attribute or by its group. */
  get isDisabled(): boolean {
    return this.input.disabled;
  }

  /** True when this radio is the group's Tab stop (roving tabindex). */
  get isTabbable(): boolean {
    return !this.input.disabled && this.input.tabIndex >= 0;
  }

  /** Marked invalid to assistive technology (`aria-invalid="true"`, from the group's `error`). */
  get isInvalid(): boolean {
    return this.input.getAttribute('aria-invalid') === 'true';
  }

  /** `aria-posinset` / `aria-setsize`: what a screen reader announces as "2 of 3". */
  get position(): { index: number; size: number } {
    return {
      index: Number(this.input.getAttribute('aria-posinset') ?? 0),
      size: Number(this.input.getAttribute('aria-setsize') ?? 0),
    };
  }

  /** Computed colour of the circle's outline (`border-color`): the selected colour when checked. */
  get outlineColor(): string {
    return getComputedStyle(this.input).borderTopColor;
  }

  /** Focus is delegated to the inner input: `isFocused` and `isFocusVisible` check it. */
  protected override get focusTarget(): Element {
    return this.input;
  }

  // ---- Actions ----

  /** Pointer click on the circle. */
  async click(): Promise<void> {
    await this.user.click(this.input);
  }

  /** Pointer click on the visible label text, which selects the radio through the `<label>`. */
  async clickLabel(): Promise<void> {
    const text = this.row.querySelector('.kpzi-radio__label');
    await this.user.click(text ?? this.row);
  }

  /** Moves keyboard focus to the circle. */
  focus(): Promise<void> {
    // user-event's Tab does not walk into shadow roots; `delegatesFocus` forwards host focus to
    // the inner input exactly as a Tab press would. Async like every other action.
    this.host.focus();
    return Promise.resolve();
  }

  /** Focuses the radio and presses Space, which selects a native radio. */
  async pressSpace(): Promise<void> {
    await this.focus();
    await this.user.keyboard(' ');
  }
}
