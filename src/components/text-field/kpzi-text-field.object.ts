import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_TEXT_FIELD_TAG } from './index';
import type { KpziTextField } from './kpzi-text-field';

/**
 * Component object for `<kpzi-text-field>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 *
 * Testing Library's role queries do not reach into shadow roots, so
 * `canvas.getByRole('textbox')` cannot find the input inside a `<kpzi-text-field>`. Use this
 * object:
 *
 * ```ts
 * const email = KpziTextFieldObject.get(canvasElement, 'Email', { user: userEvent });
 * await email.type('ada@example.com');
 * await expect(email.value).toBe('ada@example.com');
 * ```
 */
export class KpziTextFieldObject extends KpziComponentObject<KpziTextField> {
  static readonly tag = KPZI_TEXT_FIELD_TAG;

  // ---- Finders ----

  /** Every `<kpzi-text-field>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziTextFieldObject[] {
    return [...root.querySelectorAll<KpziTextField>(KPZI_TEXT_FIELD_TAG)].map(
      (host) => new KpziTextFieldObject(host, options.user),
    );
  }

  /**
   * The one `<kpzi-text-field>` in `root` whose accessible name (its label) matches `name` (exact
   * string or RegExp). Throws, listing the names found, when there is not exactly one.
   */
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziTextFieldObject {
    return pickOne(
      KpziTextFieldObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_TEXT_FIELD_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziTextFieldObject> {
    return waitForObject(() => KpziTextFieldObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziTextField, user?: KpziUser): KpziTextFieldObject {
    return new KpziTextFieldObject(host, user);
  }

  // ---- Queries ----

  /** The inner native `<input>`: what a pointer or keyboard user types into. */
  get input(): HTMLInputElement {
    const input = this.shadow.querySelector<HTMLInputElement>('input');
    if (!input) throw new Error('<kpzi-text-field> rendered no inner input.');
    return input;
  }

  /** The visible `<label>` that names the input. */
  get labelElement(): HTMLLabelElement {
    const label = this.input.labels?.[0];
    if (!label) throw new Error('<kpzi-text-field> rendered no label for its input.');
    return label;
  }

  /**
   * Accessible name: the text of the input's `<label>`, without the required asterisk (CSS
   * generated content with empty alternative text, so it is not part of the name).
   */
  get accessibleName(): string {
    return this.accessibleNameOf(this.input, this.input.labels?.[0]?.textContent);
  }

  /** The text the input is described by (`aria-describedby`): helper or error text. */
  get description(): string {
    const ids = this.input.getAttribute('aria-describedby')?.split(/\s+/) ?? [];
    return normaliseText(
      ids.map((id) => this.shadow.getElementById(id)?.textContent ?? '').join(' '),
    );
  }

  /** The text in the field, as the user sees it. */
  get value(): string {
    return this.input.value;
  }

  /** The inner input's `type` (`text`, `email`, ...). */
  get inputType(): string {
    return this.input.type;
  }

  get placeholder(): string {
    return this.input.placeholder;
  }

  /** Disabled by its own `disabled` attribute or by a disabled ancestor `<fieldset>`. */
  get isDisabled(): boolean {
    return this.input.disabled;
  }

  get isReadOnly(): boolean {
    return this.input.readOnly;
  }

  get isRequired(): boolean {
    return this.input.required;
  }

  /** Whether the label shows the required asterisk (generated content on the label). */
  get showsRequiredMarker(): boolean {
    return getComputedStyle(this.labelElement, '::after').content.includes('*');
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

  /** Computed colour of the field's outline (the input's `border-color`). */
  get outlineColor(): string {
    return getComputedStyle(this.input).borderTopColor;
  }

  /** Focus is delegated to the inner input: `isFocused` and `isFocusVisible` check it. */
  protected override get focusTarget(): Element {
    return this.input;
  }

  /** The selected range of the text, `[start, end]`. */
  get selection(): [number | null, number | null] {
    return [this.input.selectionStart, this.input.selectionEnd];
  }

  /** Names of the icon slots that have content and are shown. */
  get icons(): ('leading' | 'trailing')[] {
    return (['leading', 'trailing'] as const).filter((name) => {
      const wrapper = this.shadow.querySelector<HTMLElement>(`[part~="${name}"]`);
      return wrapper !== null && !wrapper.hidden;
    });
  }

  /** Names of the icon slots whose wrapper is hidden from assistive technology (`aria-hidden`). */
  get iconsHiddenFromAssistiveTech(): ('leading' | 'trailing')[] {
    return (['leading', 'trailing'] as const).filter(
      (name) =>
        this.shadow.querySelector(`[part~="${name}"]`)?.getAttribute('aria-hidden') === 'true',
    );
  }

  // ---- Actions ----

  /** Pointer click in the input. */
  async click(): Promise<void> {
    await this.user.click(this.input);
  }

  /** Pointer click on the visible label, which focuses the input through `<label for>`. */
  async clickLabel(): Promise<void> {
    await this.user.click(this.labelElement);
  }

  /** Moves keyboard focus to the input. */
  focus(): Promise<void> {
    // user-event's Tab does not walk into shadow roots; `delegatesFocus` forwards host focus to
    // the inner input exactly as a Tab press would. Async like every other action.
    this.host.focus();
    return Promise.resolve();
  }

  /** Clicks into the input and types `text` at the end, one key at a time. */
  async type(text: string): Promise<void> {
    await this.user.type(this.input, text);
  }

  /** Clears the input as a user would: select all, then Backspace. */
  async clear(): Promise<void> {
    // user-event's `clear` checks `document.activeElement`, which is the host for a focused
    // shadow input, and user-event tracks its own selection, so type Backspace over a selection
    // of the whole value instead.
    if (!this.input.value) return;
    await this.user.type(this.input, '{Backspace}', {
      initialSelectionStart: 0,
      initialSelectionEnd: this.input.value.length,
    });
  }

  /** Moves focus out of the field by clicking the page. */
  async blur(): Promise<void> {
    await this.user.click(this.host.ownerDocument.body);
  }

  /**
   * Commits the edit: fires the native `change` the browser fires on the input when a user
   * leaves an edited field or presses Enter. user-event's edits are synthetic, so the browser does
   * not fire it for them, and user-event's own `change` tracking does not reach into shadow
   * roots. The host's re-dispatch of the native event is what this exercises.
   */
  async commit(): Promise<void> {
    // No user action fires this \`change\` in a test (see above), so it is dispatched by hand; it
    // is not an input event and moves no focus. Typing itself goes through user-event.
    // eslint-disable-next-line no-restricted-syntax
    this.input.dispatchEvent(new Event('change', { bubbles: true }));
    await this.blur();
  }

  /** Presses Enter in the input: commits the edit (`change`) and submits the form implicitly. */
  async pressEnter(): Promise<void> {
    await this.focus();
    await this.user.keyboard('{Enter}');
  }
}
