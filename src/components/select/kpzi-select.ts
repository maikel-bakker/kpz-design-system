import { FormControlController, KpziElement, bool, setFormAttribute, str } from '../../core';
import { selectHostStyles, selectStyles } from './kpzi-select.css';

/**
 * The public attribute/property API of `<kpzi-select>`. Each key is a property; its attribute is
 * the kebab-case form, which for these keys is the native `<select>` attribute name. The React
 * adapter props and the JSX attribute types are derived from this object, so add or change props
 * here only.
 *
 * Every prop reflects except `value`: see its comment.
 */
export const selectProps = {
  /**
   * Visible label text above the field, and the select's accessible name. Required: without it
   * the select has no name, and the element warns once in the console.
   */
  label: str(),
  /**
   * The selected option's value. The property is live: it follows the user's choice, and setting
   * it selects the first option with that value. The attribute selects too, but a choice by the
   * user does not write it back. A value no option has is kept and applied as soon as a matching
   * option is added (options loaded later); until then the default option stays selected. The
   * value when the element is first connected is what a form reset restores.
   */
  value: str(),
  /** Form field name. The selected value is submitted under this name. */
  name: str(),
  /** Autofill hint, as the native `autocomplete` attribute (`country`, `address-level1`, ...). */
  autocomplete: str(),
  /**
   * An option with a non-empty value must be selected for the form to be valid (`valueMissing`).
   * Adds an asterisk. Pair it with an empty-value first option (`<option value="">Choose…</option>`).
   */
  required: bool(),
  /** Disables the select. A disabled ancestor `<fieldset>` disables it too. */
  disabled: bool(),
  /** Helper text under the field, linked with `aria-describedby`. Hidden while `error` is set. */
  helper: str(),
  /**
   * Error message under the field. Non-empty: error style, `aria-invalid="true"`, linked with
   * `aria-describedby`, and the element is invalid (`customError`) with this message.
   */
  error: str(),
};

/** Light-DOM children mirrored into the inner `<select>`: what a native select can contain. */
const MIRRORED = new Set(['OPTION', 'OPTGROUP', 'HR']);

// One missing-label warning per tag per page, not per instance.
const warnedMissingLabel = new Set<string>();

/**
 * `<kpzi-select>`: a form-associated single select wrapping a native `<select>`, with a visible
 * label above the field and helper and error text. The closed field looks like
 * `<kpzi-text-field>`; the open list is the browser's own picker.
 *
 * Options are written as light-DOM `<option>`, `<optgroup>` (and `<hr>`) children of the host.
 * Options cannot be slotted into a shadow `<select>`, so the element mirrors them: it clones them
 * into the inner select and keeps the copy in step with a `MutationObserver` (children, attributes
 * and text), keeping the selection. The light-DOM options are not rendered themselves; their
 * `selected` property follows the selection.
 *
 * Visuals come from the HTML/CSS layer (`select.css`): the shadow root renders the same
 * `.kpzi-select` markup as plain HTML and adopts that stylesheet. This class adds behaviour only;
 * the form plumbing is the shared `FormControlController`.
 *
 * @slot - Not rendered: `<option>`, `<optgroup>` and `<hr>` children are mirrored into the inner
 *   select instead. Other children are ignored.
 * @csspart container - The inner `<div class="kpzi-select">`.
 * @csspart label - The visible `<label>`.
 * @csspart control - The wrapper around the select, which draws the chevron.
 * @csspart select - The inner native `<select>`.
 * @csspart helper - Helper text (hidden when empty or while `error` is set).
 * @csspart error - Error text (hidden when empty).
 * @fires input - Native, composed: bubbles from the host when the user selects an option.
 * @fires change - Re-dispatched from the host (bubbles, composed) when the user selects an
 *   option, as for a native select. Not fired for changes made from code.
 */
export class KpziSelect extends KpziElement({
  props: selectProps,
  styles: [selectStyles, selectHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;

  // `value` is in the schema (attribute, React prop, JSX type, manifest), but its property is
  // live and does not reflect, like a native select's. This replaces the generated accessor.
  static {
    Object.defineProperty(this.prototype, 'value', {
      configurable: true,
      enumerable: true,
      get(this: KpziSelect): string {
        this.#flush();
        return this.#select.value;
      },
      set(this: KpziSelect, value: string | null | undefined) {
        this.#flush();
        this.#requested = value == null ? '' : String(value);
        this.#applySelection();
        this.#syncSelection();
      },
    });
  }

  readonly #select: HTMLSelectElement;
  readonly #label: HTMLLabelElement;
  readonly #form: FormControlController;
  readonly #observer: MutationObserver;
  /**
   * The value asked for by the `value` attribute or property, a reset or the user's choice; null
   * while the selection follows the options' `selected` attributes. Re-applied after every
   * mirror, so a re-render of the options keeps the selection and a value set before its option
   * exists is selected when it arrives.
   */
  #requested: string | null = null;
  /** What a reset restores; undefined restores the options' own defaults, as native. */
  #defaultValue: string | undefined;

  constructor() {
    super();

    const field = document.createElement('div');
    field.className = 'kpzi-select';
    field.setAttribute('part', 'container');

    const select = document.createElement('select');
    select.id = 'select';
    select.className = 'kpzi-select__input';
    select.setAttribute('part', 'select');

    const label = document.createElement('label');
    label.className = 'kpzi-select__label';
    label.setAttribute('part', 'label');
    label.htmlFor = select.id;

    const control = document.createElement('div');
    control.className = 'kpzi-select__control';
    control.setAttribute('part', 'control');
    control.append(select);

    const helper = document.createElement('div');
    helper.className = 'kpzi-select__helper';
    helper.setAttribute('part', 'helper');

    const error = document.createElement('div');
    error.className = 'kpzi-select__error';
    error.setAttribute('part', 'error');

    field.append(label, control, helper, error);
    this.renderRoot.append(field);
    this.#select = select;
    this.#label = label;

    this.#form = new FormControlController(this, {
      internals: this.attachInternals(),
      control: select,
      helper,
      error,
      label,
      // The value lives in the select, so host listeners already read the new value; record it
      // as the requested value (so a re-mirror keeps it) and update the form before they run.
      onControlEvent: () => {
        this.#requested = select.value;
        this.#syncSelection();
      },
    });

    this.#observer = new MutationObserver((records) => {
      if (records.some(this.#isOptionMutation)) this.#mirror();
    });
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true,
    });

    // A `value` property set before the element was upgraded is an own property that hides the
    // accessor: take it over.
    const early = Object.getOwnPropertyDescriptor(this, 'value');
    delete (this as { value?: unknown }).value;

    this.#mirror();
    this.updateAll();
    if (early) this.value = early.value as string;
  }

  // ---- Properties ----
  // Schema props are generated from `selectProps` by KpziElement; `value` is replaced above.

  /**
   * The value a form reset restores: the value the element had when it was first connected (from
   * the `value` attribute, or the property set before insertion, as React 19 does), otherwise the
   * value of the option a native reset selects (the last option with a `selected` attribute, or
   * the first enabled option). Setting it changes what reset restores, not the current value.
   */
  get defaultValue(): string {
    this.#flush();
    return this.#defaultValue ?? this.#select.options[this.#defaultIndex()]?.value ?? '';
  }

  set defaultValue(value: string) {
    this.#defaultValue = value == null ? '' : String(value);
  }

  /** Index of the selected option, or -1 when none is. Setting it selects by position. */
  get selectedIndex(): number {
    this.#flush();
    return this.#select.selectedIndex;
  }

  set selectedIndex(index: number) {
    this.#flush();
    this.#select.selectedIndex = index;
    this.#requested = this.#select.selectedIndex === -1 ? null : this.#select.value;
    this.#syncSelection();
  }

  /**
   * The host's light-DOM `<option>` elements (direct children and inside `<optgroup>`s), in order.
   * A snapshot array, not a live collection. Add, remove or edit options in the light DOM.
   */
  get options(): HTMLOptionElement[] {
    return [
      ...this.querySelectorAll<HTMLOptionElement>(':scope > option, :scope > optgroup > option'),
    ];
  }

  /** The selected light-DOM `<option>` (an array of one, or empty), as `selectedOptions`. */
  get selectedOptions(): HTMLOptionElement[] {
    const index = this.selectedIndex;
    const option = index === -1 ? undefined : this.options[index];
    return option ? [option] : [];
  }

  /** The form owner, as for native controls. */
  get form(): HTMLFormElement | null {
    return this.#form.form;
  }

  set form(id: string | null | undefined) {
    setFormAttribute(this, id);
  }

  /** `<label>` elements associated with the host. They do not name the inner select: use `label`. */
  get labels(): NodeList {
    return this.#form.labels;
  }

  get validity(): ValidityState {
    this.#flush();
    return this.#form.validity;
  }

  get validationMessage(): string {
    this.#flush();
    return this.#form.validationMessage;
  }

  get willValidate(): boolean {
    return this.#form.willValidate;
  }

  checkValidity(): boolean {
    this.#flush();
    return this.#form.checkValidity();
  }

  /** Checks validity and, when invalid, shows the browser's message on the select. */
  reportValidity(): boolean {
    this.#flush();
    return this.#form.reportValidity();
  }

  // ---- Lifecycle ----

  connectedCallback(): void {
    this.#defaultValue ??= this.#requested ?? undefined;
    this.#form.connected();
    // After the current task, so frameworks that set props after inserting the element are done.
    queueMicrotask(() => this.#warnMissingLabel());
  }

  formDisabledCallback(disabled: boolean): void {
    this.#form.setFormDisabled(disabled);
    this.update(new Set());
  }

  formResetCallback(): void {
    this.#flush();
    this.#requested = this.#defaultValue ?? null;
    this.#applySelection();
    this.#syncSelection();
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = state;
  }

  // ---- Internals ----

  /** Writes the current props into the inner select and label. */
  protected override update(changed: ReadonlySet<keyof typeof selectProps>): void {
    const select = this.#select;
    if (changed.has('value')) {
      this.#requested = this.getAttribute('value');
      this.#applySelection();
    }
    select.disabled = this.#form.isDisabled;
    select.required = this.required;
    if (this.autocomplete) select.setAttribute('autocomplete', this.autocomplete);
    else select.removeAttribute('autocomplete');
    this.#label.textContent = this.label;
    this.#syncSelection();
  }

  /** Mutations that change the options: anything below the host, not the host's own attributes. */
  #isOptionMutation = (record: MutationRecord): boolean =>
    !(record.type === 'attributes' && record.target === this);

  /** Mirrors pending option mutations now, so reads right after a change see it. */
  #flush(): void {
    if (this.#observer.takeRecords().some(this.#isOptionMutation)) this.#mirror();
  }

  /**
   * Replaces the inner select's options with clones of the host's light-DOM options, then
   * restores the selection. A clone with a `selected` attribute is selected by the browser as it
   * is inserted, so without a requested value the options' own defaults apply, as native.
   */
  #mirror(): void {
    const clones = [...this.children]
      .filter((child) => MIRRORED.has(child.tagName))
      .map((child) => child.cloneNode(true));
    this.#select.replaceChildren(...clones);
    if (this.#requested !== null) this.#applySelection();
    else this.#select.selectedIndex = this.#defaultIndex();
    this.#syncSelection();
  }

  /**
   * Selects the first option with the requested value. Without a requested value, or when no
   * option has it (yet), selects the default option: what a native reset selects.
   */
  #applySelection(): void {
    const select = this.#select;
    const requested = this.#requested;
    const match =
      requested === null ? -1 : [...select.options].findIndex((o) => o.value === requested);
    select.selectedIndex = match !== -1 ? match : this.#defaultIndex();
  }

  /** The option a native reset selects: the last with `selected`, else the first enabled one. */
  #defaultIndex(): number {
    const options = this.#select.options;
    for (let i = options.length - 1; i >= 0; i--) if (options[i].defaultSelected) return i;
    return [...options].findIndex((option) => !option.disabled);
  }

  /**
   * Copies the selection to the light-DOM options' `selected` property (a property, so no
   * mutation is observed), and updates the form value and validity.
   */
  #syncSelection(): void {
    const clones = this.#select.options;
    this.options.forEach((option, index) => {
      option.selected = clones[index]?.selected ?? false;
    });
    const select = this.#select;
    // As native: with no option selected, nothing is submitted.
    this.#form.setFormValue(select.selectedIndex === -1 ? null : select.value, select.value);
    this.#form.sync({ helper: this.helper, error: this.error });
    // Chromium exposes a required <select> whose empty option is selected as invalid from the
    // start (it does not for an <input>), so screen readers said "invalid" before anyone chose.
    // Only an app-set `error` marks the field invalid (#80), as in the text field: say so.
    if (!this.error) select.setAttribute('aria-invalid', 'false');
  }

  #warnMissingLabel(): void {
    const tag = this.localName;
    if (!this.isConnected || this.label || this.#form.externalLabel || warnedMissingLabel.has(tag))
      return;
    warnedMissingLabel.add(tag);
    console.warn(
      `<${tag}>: set the \`label\` attribute. It is the visible label and the select's accessible name.`,
      this,
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-select': KpziSelect;
  }
}
