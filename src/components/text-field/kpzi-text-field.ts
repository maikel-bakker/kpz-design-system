import { FormControlController, KpziElement, bool, oneOf, setFormAttribute, str } from '../../core';
import { TEXT_FIELD_TYPES, textFieldHostStyles, textFieldStyles } from './kpzi-text-field.css';

export type KpziTextFieldType = (typeof TEXT_FIELD_TYPES)[number];

export const KPZI_TEXT_FIELD_DEFAULT_TYPE: KpziTextFieldType = 'text';

/**
 * The public attribute/property API of `<kpzi-text-field>`. Each key is a property; its attribute
 * is the kebab-case form, which for these keys is the native `<input>` attribute name. The React
 * adapter props and the JSX attribute types are derived from this object, so add or change props
 * here only.
 *
 * Every prop reflects except `value`: see its comment.
 */
export const textFieldProps = {
  /**
   * Visible label text above the field, and the input's accessible name. Required: without it
   * the field has no name, and the element warns once in the console.
   */
  label: str(),
  /**
   * Input type: `text` (default), `email`, `password`, `search`, `tel`, `url` or `number`. Other
   * values fall back to `text`.
   */
  type: oneOf(TEXT_FIELD_TYPES, KPZI_TEXT_FIELD_DEFAULT_TYPE),
  /**
   * The current value. The property is live: it follows typing and setting it replaces the text.
   * The attribute sets the value too, but typing does not write the attribute back (so a password
   * never appears in the DOM). The value when the element is first connected is the default that
   * a form reset restores (`defaultValue`).
   */
  value: str(),
  /** Form field name. The value is submitted under this name. */
  name: str(),
  /** Short example of the expected format, shown while the field is empty. Never a label. */
  placeholder: str(),
  /** Autofill hint, as the native `autocomplete` attribute (`email`, `new-password`, `off`, ...). */
  autocomplete: str(),
  /** Virtual keyboard hint, as the native `inputmode` attribute (`numeric`, `decimal`, ...). */
  inputmode: str(),
  /** The field must have a value for the form to be valid (`valueMissing`). Adds an asterisk. */
  required: bool(),
  /** Disables the field. A disabled ancestor `<fieldset>` disables it too. */
  disabled: bool(),
  /** The value can be focused, selected and submitted, but not edited. */
  readonly: bool(),
  /** Minimum length in characters (`tooShort`), as the native attribute. */
  minlength: str(),
  /** Maximum length in characters, as the native attribute: typing stops at this length. */
  maxlength: str(),
  /** Regular expression the whole value must match (`patternMismatch`), as the native attribute. */
  pattern: str(),
  /** Minimum value for `type="number"` (`rangeUnderflow`). */
  min: str(),
  /** Maximum value for `type="number"` (`rangeOverflow`). */
  max: str(),
  /** Step for `type="number"` (`stepMismatch`). */
  step: str(),
  /** Helper text under the field, linked with `aria-describedby`. Hidden while `error` is set. */
  helper: str(),
  /**
   * Error message under the field. Non-empty: error style, `aria-invalid="true"`, linked with
   * `aria-describedby`, and the element is invalid (`customError`) with this message.
   */
  error: str(),
};

/** Schema props written to the inner input as attributes, removed when empty. */
const INPUT_ATTRIBUTES = [
  'placeholder',
  'autocomplete',
  'inputmode',
  'minlength',
  'maxlength',
  'pattern',
  'min',
  'max',
  'step',
] as const satisfies readonly (keyof typeof textFieldProps)[];

// One missing-label warning per tag per page, not per instance.
const warnedMissingLabel = new Set<string>();

/**
 * `<kpzi-text-field>`: a form-associated, single-line text field wrapping a native `<input>`, with
 * a visible label above the field, optional icons, and helper and error text.
 *
 * Visuals come from the HTML/CSS layer (`text-field.css`): the shadow root renders the same
 * `.kpzi-text-field` markup as plain HTML and adopts that stylesheet. This class adds behaviour
 * only; the form plumbing is the shared `FormControlController`.
 *
 * @slot leading - Decorative icon before the text, inside the outline: a `<kpzi-icon>`.
 * @slot trailing - Decorative icon after the text, inside the outline: a `<kpzi-icon>`.
 * @csspart container - The inner `<div class="kpzi-text-field">`.
 * @csspart label - The visible `<label>`.
 * @csspart control - The wrapper around the input and its icons.
 * @csspart input - The inner native `<input>`.
 * @csspart leading - Wrapper around the `leading` slot (hidden when empty).
 * @csspart trailing - Wrapper around the `trailing` slot (hidden when empty).
 * @csspart helper - Helper text (hidden when empty or while `error` is set).
 * @csspart error - Error text (hidden when empty).
 * @fires input - Native, composed: bubbles from the host on every edit by the user.
 * @fires change - Re-dispatched from the host (bubbles, composed) when the user commits an edit
 *   (on blur or Enter), as for a native input.
 */
export class KpziTextField extends KpziElement({
  props: textFieldProps,
  styles: [textFieldStyles, textFieldHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;

  // `value` is in the schema (attribute, React prop, JSX type, manifest), but its property is
  // live and does not reflect, like a native input's. This replaces the generated accessor.
  static {
    Object.defineProperty(this.prototype, 'value', {
      configurable: true,
      enumerable: true,
      get(this: KpziTextField): string {
        return this.#input.value;
      },
      set(this: KpziTextField, value: string | null | undefined) {
        this.#input.value = value ?? '';
        this.#syncForm();
      },
    });
  }

  readonly #input: HTMLInputElement;
  readonly #label: HTMLLabelElement;
  readonly #form: FormControlController;
  #defaultValue: string | undefined;

  constructor() {
    super();

    const field = document.createElement('div');
    field.className = 'kpzi-text-field';
    field.setAttribute('part', 'container');

    const input = document.createElement('input');
    input.id = 'input';
    input.className = 'kpzi-text-field__input';
    input.setAttribute('part', 'input');

    const label = document.createElement('label');
    label.className = 'kpzi-text-field__label';
    label.setAttribute('part', 'label');
    label.htmlFor = input.id;

    const control = document.createElement('div');
    control.className = 'kpzi-text-field__control';
    control.setAttribute('part', 'control');
    control.append(this.#iconSlot('leading'), input, this.#iconSlot('trailing'));

    const helper = document.createElement('div');
    helper.className = 'kpzi-text-field__helper';
    helper.setAttribute('part', 'helper');

    const error = document.createElement('div');
    error.className = 'kpzi-text-field__error';
    error.setAttribute('part', 'error');

    field.append(label, control, helper, error);
    this.renderRoot.append(field);
    this.#input = input;
    this.#label = label;

    this.#form = new FormControlController(this, {
      internals: this.attachInternals(),
      control: input,
      helper,
      error,
      // The value lives in the input, so host listeners already read the new value; only the
      // form value and validity need updating before they run.
      onControlEvent: () => this.#syncForm(),
    });
    input.addEventListener('keydown', this.#onKeydown);

    // A `value` property set before the element was upgraded is an own property that hides the
    // accessor: take it over.
    const early = Object.getOwnPropertyDescriptor(this, 'value');
    delete (this as { value?: unknown }).value;

    this.updateAll();
    if (early) this.value = early.value as string;
  }

  /** A decorative icon wrapper, hidden while its slot is empty so the input gets no icon padding. */
  #iconSlot(name: 'leading' | 'trailing'): HTMLSpanElement {
    const wrapper = document.createElement('span');
    wrapper.className = `kpzi-text-field__${name}`;
    wrapper.setAttribute('part', name);
    // The icons are decorative: hide the wrapper, so an icon given a `label` by mistake is not
    // announced as an image inside the field. The label names the field.
    wrapper.setAttribute('aria-hidden', 'true');
    wrapper.hidden = true;
    const slot = document.createElement('slot');
    slot.name = name;
    slot.addEventListener('slotchange', () => {
      wrapper.hidden = slot.assignedElements({ flatten: true }).length === 0;
    });
    wrapper.append(slot);
    return wrapper;
  }

  // ---- Properties ----
  // Schema props are generated from `textFieldProps` by KpziElement; `value` is replaced above.

  /**
   * The value a form reset restores: the value the element had when it was first connected (from
   * the `value` attribute, or the property set before insertion, as React 19 does). Setting it
   * changes what reset restores, not the current value.
   */
  get defaultValue(): string {
    return this.#defaultValue ?? this.#input.value;
  }

  set defaultValue(value: string) {
    this.#defaultValue = value == null ? '' : String(value);
  }

  /** The form owner, as for native controls. */
  get form(): HTMLFormElement | null {
    return this.#form.form;
  }

  set form(id: string | null | undefined) {
    setFormAttribute(this, id);
  }

  /** `<label>` elements associated with the host. They do not name the inner input: use `label`. */
  get labels(): NodeList {
    return this.#form.labels;
  }

  get validity(): ValidityState {
    return this.#form.validity;
  }

  get validationMessage(): string {
    return this.#form.validationMessage;
  }

  get willValidate(): boolean {
    return this.#form.willValidate;
  }

  checkValidity(): boolean {
    return this.#form.checkValidity();
  }

  /** Checks validity and, when invalid, shows the browser's message on the input. */
  reportValidity(): boolean {
    return this.#form.reportValidity();
  }

  /** Selects all the text, as `HTMLInputElement.select()`. */
  select(): void {
    this.#input.select();
  }

  /**
   * Selects a range of the text, as `HTMLInputElement.setSelectionRange()`. Like native, it
   * throws for `type="email"` and `type="number"`, which have no text selection API.
   */
  setSelectionRange(start: number, end: number, direction?: 'forward' | 'backward' | 'none'): void {
    this.#input.setSelectionRange(start, end, direction);
  }

  // ---- Lifecycle ----

  connectedCallback(): void {
    this.#defaultValue ??= this.#input.value;
    this.#form.connected();
    // After the current task, so frameworks that set props after inserting the element are done.
    queueMicrotask(() => this.#warnMissingLabel());
  }

  formDisabledCallback(disabled: boolean): void {
    this.#form.setFormDisabled(disabled);
    this.update(new Set());
  }

  formResetCallback(): void {
    this.value = this.defaultValue;
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = state;
  }

  // ---- Internals ----

  /** Writes the current props into the inner input and label. */
  protected override update(changed: ReadonlySet<keyof typeof textFieldProps>): void {
    const input = this.#input;
    // Type first: it decides how the value below is sanitised.
    input.type = this.type;
    if (changed.has('value')) input.value = this.getAttribute('value') ?? '';
    input.disabled = this.#form.isDisabled;
    input.required = this.required;
    input.readOnly = this.readonly;
    for (const key of INPUT_ATTRIBUTES) {
      const value = this[key];
      if (value) input.setAttribute(key, value);
      else input.removeAttribute(key);
    }
    this.#label.textContent = this.label;
    this.#syncForm();
  }

  #syncForm(): void {
    const value = this.#input.value;
    this.#form.setFormValue(value, value);
    this.#form.sync({ helper: this.helper, error: this.error });
  }

  /**
   * Implicit submission. The inner input's form owner is not the host's form (it sits in a shadow
   * root), so the browser does not submit on Enter. Do what it would: submit the host's form with
   * its default button (the first submit button) as the submitter. A disabled default button
   * blocks submission, as native. `requestSubmit(submitter)` only accepts native submit buttons,
   * so a `<kpzi-button type="submit">` default is not passed: the form is submitted without a
   * submitter. Whether the shared form-control helper should do this for every control is #87.
   */
  #onKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' || event.isComposing || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const form = this.form;
    if (!form) return;
    const submitter = [...form.elements].find(
      (element) => (element as Element & { type?: unknown }).type === 'submit',
    );
    if (submitter?.matches(':disabled')) return;
    if (submitter instanceof HTMLButtonElement || submitter instanceof HTMLInputElement) {
      form.requestSubmit(submitter);
    } else {
      form.requestSubmit();
    }
  };

  #warnMissingLabel(): void {
    const tag = this.localName;
    if (!this.isConnected || this.label || warnedMissingLabel.has(tag)) return;
    warnedMissingLabel.add(tag);
    console.warn(
      `<${tag}>: set the \`label\` attribute. It is the visible label and the input's accessible name.`,
      this,
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-text-field': KpziTextField;
  }
}
