import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_TEXTAREA_TAG } from './index';
import type { KpziTextarea } from './kpzi-textarea';

/**
 * Component object for `<kpzi-textarea>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 *
 * Testing Library's role queries do not reach into shadow roots, so
 * `canvas.getByRole('textbox')` cannot find the textarea inside a `<kpzi-textarea>`. Use this
 * object:
 *
 * ```ts
 * const message = KpziTextareaObject.get(canvasElement, 'Message', { user: userEvent });
 * await message.type('Hello{Enter}World');
 * await expect(message.value).toBe('Hello\nWorld');
 * ```
 */
export class KpziTextareaObject extends KpziComponentObject<KpziTextarea> {
  static readonly tag = KPZI_TEXTAREA_TAG;

  // ---- Finders ----

  /** Every `<kpzi-textarea>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziTextareaObject[] {
    return [...root.querySelectorAll<KpziTextarea>(KPZI_TEXTAREA_TAG)].map(
      (host) => new KpziTextareaObject(host, options.user),
    );
  }

  /**
   * The one `<kpzi-textarea>` in `root` whose accessible name (its label) matches `name` (exact
   * string or RegExp). Throws, listing the names found, when there is not exactly one.
   */
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziTextareaObject {
    return pickOne(
      KpziTextareaObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_TEXTAREA_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziTextareaObject> {
    return waitForObject(() => KpziTextareaObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziTextarea, user?: KpziUser): KpziTextareaObject {
    return new KpziTextareaObject(host, user);
  }

  // ---- Queries ----

  /** The inner native `<textarea>`: what a pointer or keyboard user types into. */
  get textarea(): HTMLTextAreaElement {
    const textarea = this.shadow.querySelector<HTMLTextAreaElement>('textarea');
    if (!textarea) throw new Error('<kpzi-textarea> rendered no inner textarea.');
    return textarea;
  }

  /** The visible `<label>` that names the textarea. */
  get labelElement(): HTMLLabelElement {
    const label = this.textarea.labels?.[0];
    if (!label) throw new Error('<kpzi-textarea> rendered no label for its textarea.');
    return label;
  }

  /**
   * Accessible name: the text of the textarea's `<label>`, without the required asterisk (CSS
   * generated content with empty alternative text, so it is not part of the name).
   */
  get accessibleName(): string {
    return this.accessibleNameOf(this.textarea, this.textarea.labels?.[0]?.textContent);
  }

  /** The text the textarea is described by (`aria-describedby`): helper or error text. */
  get description(): string {
    const ids = this.textarea.getAttribute('aria-describedby')?.split(/\s+/) ?? [];
    return normaliseText(
      ids.map((id) => this.shadow.getElementById(id)?.textContent ?? '').join(' '),
    );
  }

  /** The text in the field, as the user sees it, with `\n` line breaks. */
  get value(): string {
    return this.textarea.value;
  }

  get placeholder(): string {
    return this.textarea.placeholder;
  }

  /** The `rows` the inner textarea has. */
  get rows(): number {
    return this.textarea.rows;
  }

  /** Disabled by its own `disabled` attribute or by a disabled ancestor `<fieldset>`. */
  get isDisabled(): boolean {
    return this.textarea.disabled;
  }

  get isReadOnly(): boolean {
    return this.textarea.readOnly;
  }

  get isRequired(): boolean {
    return this.textarea.required;
  }

  /** Whether the label shows the required asterisk (generated content on the label). */
  get showsRequiredMarker(): boolean {
    return getComputedStyle(this.labelElement, '::after').content.includes('*');
  }

  /** Marked invalid to assistive technology (`aria-invalid="true"`, from an `error`). */
  get isInvalid(): boolean {
    return this.textarea.getAttribute('aria-invalid') === 'true';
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

  /** Focus is delegated to the inner textarea: `isFocused` and `isFocusVisible` check it. */
  protected override get focusTarget(): Element {
    return this.textarea;
  }

  /** The selected range of the text, `[start, end]`. */
  get selection(): [number, number] {
    return [this.textarea.selectionStart, this.textarea.selectionEnd];
  }

  /**
   * The computed `resize` of the textarea as a logical value: `block` (the height), `inline`,
   * `both` or `none`. Firefox computes `resize: block` to the physical `vertical` (and `inline` to
   * `horizontal`), Chromium and WebKit keep the logical value; KPZI supports horizontal writing
   * modes only, so the two map one to one.
   */
  get resize(): string {
    const value = getComputedStyle(this.textarea).resize;
    const logical: Record<string, string> = { vertical: 'block', horizontal: 'inline' };
    return logical[value] ?? value;
  }

  /** Whether the textarea sizes to its content (`field-sizing: content`). */
  get growsWithContent(): boolean {
    return getComputedStyle(this.textarea).getPropertyValue('field-sizing') === 'content';
  }

  /** Rendered height of the textarea, in CSS pixels. */
  get height(): number {
    return this.textarea.getBoundingClientRect().height;
  }

  /** Height of one line of text, in CSS pixels (the textarea's computed line height). */
  get lineHeight(): number {
    return parseFloat(getComputedStyle(this.textarea).lineHeight);
  }

  /** True when the text is taller than the field, so it scrolls. */
  get isScrollable(): boolean {
    return this.textarea.scrollHeight > this.textarea.clientHeight;
  }

  /** The forwarded `spellcheck` attribute on the inner textarea, or null. */
  get spellcheck(): string | null {
    return this.textarea.getAttribute('spellcheck');
  }

  // ---- Actions ----

  /** Pointer click in the textarea. */
  async click(): Promise<void> {
    await this.user.click(this.textarea);
  }

  /** Pointer click on the visible label, which focuses the textarea through `<label for>`. */
  async clickLabel(): Promise<void> {
    await this.user.click(this.labelElement);
  }

  /** Moves keyboard focus to the textarea. */
  focus(): Promise<void> {
    // user-event's Tab does not walk into shadow roots; `delegatesFocus` forwards host focus to
    // the inner textarea exactly as a Tab press would. Async like every other action.
    this.host.focus();
    return Promise.resolve();
  }

  /**
   * Clicks into the textarea and types `text` at the end, one key at a time. `{Enter}` types a
   * line break, as a user pressing Enter does.
   */
  async type(text: string): Promise<void> {
    await this.user.type(this.textarea, text);
  }

  /** Clears the textarea as a user would: select all, then Backspace. */
  async clear(): Promise<void> {
    // user-event's `clear` checks `document.activeElement`, which is the host for a focused
    // shadow textarea, and user-event tracks its own selection, so type Backspace over a selection
    // of the whole value instead.
    if (!this.textarea.value) return;
    await this.user.type(this.textarea, '{Backspace}', {
      initialSelectionStart: 0,
      initialSelectionEnd: this.textarea.value.length,
    });
  }

  /** Moves focus out of the field by clicking the page. */
  async blur(): Promise<void> {
    await this.user.click(this.host.ownerDocument.body);
  }

  /**
   * Commits the edit: fires the native `change` the browser fires on the textarea when a user
   * leaves an edited field. user-event's edits are synthetic, so the browser does not fire it for
   * them, and user-event's own `change` tracking does not reach into shadow roots. The host's
   * re-dispatch of the native event is what this exercises.
   */
  async commit(): Promise<void> {
    // No user action fires this \`change\` in a test (see above), so it is dispatched by hand; it
    // is not an input event and moves no focus. Typing itself goes through user-event.
    // eslint-disable-next-line no-restricted-syntax
    this.textarea.dispatchEvent(new Event('change', { bubbles: true }));
    await this.blur();
  }

  /** Presses Enter in the focused textarea (no modifiers): inserts a line break at the caret. */
  async pressEnter(): Promise<void> {
    await this.focus();
    await this.user.keyboard('{Enter}');
  }
}
