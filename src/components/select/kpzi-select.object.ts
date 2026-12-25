import {
  KpziComponentObject,
  normaliseText,
  pickOne,
  waitForObject,
  type KpziFindOptions,
  type KpziUser,
} from '../../testing';
import { KPZI_SELECT_TAG } from './index';
import type { KpziSelect } from './kpzi-select';

/**
 * Component object for `<kpzi-select>` (see `src/testing/kpzi-component-object.ts` and
 * `.agents/skills/interaction-testing/SKILL.md`). Queries and actions only; no assertions.
 *
 * Testing Library's role queries do not reach into shadow roots, so
 * `canvas.getByRole('combobox')` cannot find the select inside a `<kpzi-select>`. Use this object:
 *
 * ```ts
 * const country = KpziSelectObject.get(canvasElement, 'Country', { user: userEvent });
 * await country.selectOption('Netherlands');
 * await expect(country.value).toBe('nl');
 * ```
 *
 * The options a user sees are the inner select's (mirrored from the host's light-DOM options);
 * the queries below read those.
 */
export class KpziSelectObject extends KpziComponentObject<KpziSelect> {
  static readonly tag = KPZI_SELECT_TAG;

  // ---- Finders ----

  /** Every `<kpzi-select>` inside `root`, in document order. */
  static all(root: ParentNode, options: KpziFindOptions = {}): KpziSelectObject[] {
    return [...root.querySelectorAll<KpziSelect>(KPZI_SELECT_TAG)].map(
      (host) => new KpziSelectObject(host, options.user),
    );
  }

  /**
   * The one `<kpzi-select>` in `root` whose accessible name (its label) matches `name` (exact
   * string or RegExp). Throws, listing the names found, when there is not exactly one.
   */
  static get(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): KpziSelectObject {
    return pickOne(
      KpziSelectObject.all(root, options),
      (o) => o.accessibleName,
      name,
      `<${KPZI_SELECT_TAG}>`,
    );
  }

  /** Like `get`, but waits for the element to appear. */
  static find(
    root: ParentNode,
    name: string | RegExp,
    options: KpziFindOptions = {},
  ): Promise<KpziSelectObject> {
    return waitForObject(() => KpziSelectObject.get(root, name, options), options.timeout);
  }

  /** Wraps an existing host element. */
  static of(host: KpziSelect, user?: KpziUser): KpziSelectObject {
    return new KpziSelectObject(host, user);
  }

  // ---- Queries ----

  /** The inner native `<select>`: what a pointer or keyboard user operates. */
  get select(): HTMLSelectElement {
    const select = this.shadow.querySelector<HTMLSelectElement>('select');
    if (!select) throw new Error('<kpzi-select> rendered no inner select.');
    return select;
  }

  /** The visible `<label>` that names the select. */
  get labelElement(): HTMLLabelElement {
    const label = this.select.labels?.[0];
    if (!label) throw new Error('<kpzi-select> rendered no label for its select.');
    return label;
  }

  /**
   * Accessible name: the text of the select's `<label>`, without the required asterisk (CSS
   * generated content with empty alternative text, so it is not part of the name).
   */
  get accessibleName(): string {
    return this.accessibleNameOf(this.select, this.select.labels?.[0]?.textContent);
  }

  /** The text the select is described by (`aria-describedby`): helper or error text. */
  get description(): string {
    const ids = this.select.getAttribute('aria-describedby')?.split(/\s+/) ?? [];
    return normaliseText(
      ids.map((id) => this.shadow.getElementById(id)?.textContent ?? '').join(' '),
    );
  }

  /** The selected option's value, as the inner select reports it. */
  get value(): string {
    return this.select.value;
  }

  get selectedIndex(): number {
    return this.select.selectedIndex;
  }

  /** The text of the selected option: what the closed field shows. */
  get selectedText(): string {
    return normaliseText(this.select.selectedOptions[0]?.textContent);
  }

  /** The labels of the options the user can pick from, in order. */
  get optionLabels(): string[] {
    return [...this.select.options].map((option) => normaliseText(option.textContent));
  }

  /** The labels of the `<optgroup>`s, in order. */
  get groupLabels(): string[] {
    return [...this.select.querySelectorAll('optgroup')].map((group) => group.label);
  }

  /** Labels of the options that cannot be picked (`disabled` on the option or its group). */
  get disabledOptionLabels(): string[] {
    return [...this.select.options]
      .filter((option) => option.matches(':disabled'))
      .map((option) => normaliseText(option.textContent));
  }

  /** Disabled by its own `disabled` attribute or by a disabled ancestor `<fieldset>`. */
  get isDisabled(): boolean {
    return this.select.disabled;
  }

  get isRequired(): boolean {
    return this.select.required;
  }

  /** Whether the label shows the required asterisk (generated content on the label). */
  get showsRequiredMarker(): boolean {
    return getComputedStyle(this.labelElement, '::after').content.includes('*');
  }

  /** Whether the selected option is an empty-value placeholder, shown in the placeholder colour. */
  get showsPlaceholder(): boolean {
    return this.select.matches(':has(option[value=""]:checked)');
  }

  /** Marked invalid to assistive technology (`aria-invalid="true"`, from an `error`). */
  get isInvalid(): boolean {
    return this.select.getAttribute('aria-invalid') === 'true';
  }

  /**
   * The select's raw `aria-invalid` attribute. `'false'` without an error: an explicit value, so
   * Chromium does not expose a required select with nothing chosen as invalid on its own.
   */
  get ariaInvalid(): string | null {
    return this.select.getAttribute('aria-invalid');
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

  /** Computed colour of the field's outline (the select's `border-color`). */
  get outlineColor(): string {
    return getComputedStyle(this.select).borderTopColor;
  }

  /** Focus is delegated to the inner select: `isFocused` and `isFocusVisible` check it. */
  protected override get focusTarget(): Element {
    return this.select;
  }

  // ---- Actions ----

  /** Pointer click on the select (opens the browser's picker for a real user). */
  async click(): Promise<void> {
    await this.user.click(this.select);
  }

  /** Pointer click on the visible label, which focuses the select through `<label for>`. */
  async clickLabel(): Promise<void> {
    await this.user.click(this.labelElement);
  }

  /** Moves keyboard focus to the select. */
  focus(): Promise<void> {
    // user-event's Tab does not walk into shadow roots; `delegatesFocus` forwards host focus to
    // the inner select exactly as a Tab press would. Async like every other action.
    this.host.focus();
    return Promise.resolve();
  }

  /**
   * Picks the option with this label (or value) as a user does in the picker: fires `input` and
   * `change`. A disabled option or a disabled select is not picked.
   */
  async selectOption(labelOrValue: string): Promise<void> {
    const option = [...this.select.options].find(
      (o) => normaliseText(o.textContent) === labelOrValue || o.value === labelOrValue,
    );
    if (!option) {
      throw new Error(
        `<kpzi-select> has no option "${labelOrValue}". Options: ${this.optionLabels.join(', ')}.`,
      );
    }
    // A real user cannot pick a disabled option or open a disabled select: nothing happens, so a
    // test can assert that nothing changed. (user-event would throw instead.)
    if (option.matches(':disabled') || this.select.disabled) return;
    await this.user.selectOptions(this.select, option);
  }

  /** Moves focus out of the select by clicking the page. */
  async blur(): Promise<void> {
    await this.user.click(this.host.ownerDocument.body);
  }
}
