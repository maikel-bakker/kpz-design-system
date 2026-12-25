import { FormControlController, KpziElement, bool, oneOf, setFormAttribute, str } from '../../core';
import { TEXTAREA_RESIZE, textareaHostStyles, textareaStyles } from './kpzi-textarea.css';

export type KpziTextareaResize = (typeof TEXTAREA_RESIZE)[number];

export const KPZI_TEXTAREA_DEFAULT_RESIZE: KpziTextareaResize = 'vertical';

/** Rows when `rows` is absent or not a positive whole number. */
export const KPZI_TEXTAREA_DEFAULT_ROWS = 3;

/**
 * The public attribute/property API of `<kpzi-textarea>`. Each key is a property; its attribute
 * is the kebab-case form, which for the native ones is the `<textarea>` attribute name. The React
 * adapter props and the JSX attribute types are derived from this object, so add or change props
 * here only.
 *
 * Every prop reflects except `value`: see its comment.
 */
export const textareaProps = {
  /**
   * Visible label text above the field, and the textarea's accessible name. Required: without it
   * the field has no name, and the element warns once in the console.
   */
  label: str(),
  /**
   * The current value. The property is live: it follows typing and setting it replaces the text.
   * The attribute sets the value too, but typing does not write the attribute back (as the text
   * field: a value in the DOM can be read by page scripts and CSS). The value when the element is
   * first connected is the default that a form reset restores (`defaultValue`).
   */
  value: str(),
  /** Form field name. The value is submitted under this name. */
  name: str(),
  /** Short example of the expected content, shown while the field is empty. Never a label. */
  placeholder: str(),
  /**
   * Visible lines of text, and the minimum height: resizing and auto-grow never go below it.
   * A positive whole number; anything else is 3.
   */
  rows: str(String(KPZI_TEXTAREA_DEFAULT_ROWS)),
  /**
   * Maximum height in lines. Beyond it the text scrolls, and the field cannot be resized taller.
   * Empty: no maximum. Mostly useful with `auto-grow`.
   */
  maxRows: str(),
  /**
   * Grow with the content, from `rows` up to `max-rows`, with CSS `field-sizing: content` (no
   * JavaScript sizing). Removes the resize handle. Where the browser does not support
   * `field-sizing`, the field keeps its `rows` height and resize handle, and scrolls.
   */
  autoGrow: bool(),
  /** `vertical` (default): the user can drag the height. `none`: fixed height, no handle. */
  resize: oneOf(TEXTAREA_RESIZE, KPZI_TEXTAREA_DEFAULT_RESIZE),
  /** Autofill hint, as the native `autocomplete` attribute (`street-address`, `off`, ...). */
  autocomplete: str(),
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
  /** Helper text under the field, linked with `aria-describedby`. Hidden while `error` is set. */
  helper: str(),
  /**
   * Error message under the field. Non-empty: error style, `aria-invalid="true"`, linked with
   * `aria-describedby`, and the element is invalid (`customError`) with this message.
   */
  error: str(),
};

/** Schema props written to the inner textarea as attributes, removed when empty. */
const TEXTAREA_ATTRIBUTES = [
  'placeholder',
  'autocomplete',
  'minlength',
  'maxlength',
] as const satisfies readonly (keyof typeof textareaProps)[];

/**
 * Global attributes on the host that are forwarded to the inner textarea. `spellcheck` is a global
 * HTML attribute with its own `HTMLElement.spellcheck` property, so it is not a schema prop.
 */
const FORWARDED_GLOBALS = ['spellcheck'] as const;

/** A positive whole number from an attribute value, or undefined. */
const positiveInteger = (value: string): number | undefined => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : undefined;
};

// One missing-label warning per tag per page, not per instance.
const warnedMissingLabel = new Set<string>();

/**
 * `<kpzi-textarea>`: a form-associated, multi-line text field wrapping a native `<textarea>`,
 * with a visible label above the field and helper and error text. The multi-line sibling of
 * `<kpzi-text-field>`: Enter inserts a new line and never submits the form.
 *
 * Visuals come from the HTML/CSS layer (`textarea.css`): the shadow root renders the same
 * `.kpzi-textarea` markup as plain HTML and adopts that stylesheet. This class adds behaviour
 * only; the form plumbing is the shared `FormControlController`.
 *
 * The global `spellcheck` attribute on the host is forwarded to the textarea.
 *
 * @csspart container - The inner `<div class="kpzi-textarea">`.
 * @csspart label - The visible `<label>`.
 * @csspart textarea - The inner native `<textarea>`.
 * @csspart helper - Helper text (hidden when empty or while `error` is set).
 * @csspart error - Error text (hidden when empty).
 * @fires input - Native, composed: bubbles from the host on every edit by the user.
 * @fires change - Re-dispatched from the host (bubbles, composed) when the user commits an edit
 *   (on blur), as for a native textarea.
 */
export class KpziTextarea extends KpziElement({
  props: textareaProps,
  styles: [textareaStyles, textareaHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, ...FORWARDED_GLOBALS];
  }

  // `value` is in the schema (attribute, React prop, JSX type, manifest), but its property is
  // live and does not reflect, like a native textarea's. This replaces the generated accessor.
  static {
    Object.defineProperty(this.prototype, 'value', {
      configurable: true,
      enumerable: true,
      get(this: KpziTextarea): string {
        return this.#textarea.value;
      },
      set(this: KpziTextarea, value: string | null | undefined) {
        this.#textarea.value = value ?? '';
        this.#syncForm();
      },
    });
  }

  readonly #field: HTMLDivElement;
  readonly #textarea: HTMLTextAreaElement;
  readonly #label: HTMLLabelElement;
  readonly #form: FormControlController;
  #defaultValue: string | undefined;

  constructor() {
    super();

    const field = document.createElement('div');
    field.className = 'kpzi-textarea';
    field.setAttribute('part', 'container');

    const textarea = document.createElement('textarea');
    textarea.id = 'textarea';
    textarea.className = 'kpzi-textarea__input';
    textarea.setAttribute('part', 'textarea');

    const label = document.createElement('label');
    label.className = 'kpzi-textarea__label';
    label.setAttribute('part', 'label');
    label.htmlFor = textarea.id;

    const helper = document.createElement('div');
    helper.className = 'kpzi-textarea__helper';
    helper.setAttribute('part', 'helper');

    const error = document.createElement('div');
    error.className = 'kpzi-textarea__error';
    error.setAttribute('part', 'error');

    field.append(label, textarea, helper, error);
    this.renderRoot.append(field);
    this.#field = field;
    this.#textarea = textarea;
    this.#label = label;

    this.#form = new FormControlController(this, {
      internals: this.attachInternals(),
      control: textarea,
      helper,
      error,
      label,
      // The value lives in the textarea, so host listeners already read the new value; only the
      // form value and validity need updating before they run.
      onControlEvent: () => this.#syncForm(),
    });

    // A `value` property set before the element was upgraded is an own property that hides the
    // accessor: take it over.
    const early = Object.getOwnPropertyDescriptor(this, 'value');
    delete (this as { value?: unknown }).value;

    this.updateAll();
    this.#forwardGlobals();
    if (early) this.value = early.value as string;
  }

  // ---- Properties ----
  // Schema props are generated from `textareaProps` by KpziElement; `value` is replaced above.

  /**
   * The value a form reset restores: the value the element had when it was first connected (from
   * the `value` attribute, or the property set before insertion, as React 19 does). Setting it
   * changes what reset restores, not the current value.
   */
  get defaultValue(): string {
    return this.#defaultValue ?? this.#textarea.value;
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

  /** `<label>` elements associated with the host. They do not name the inner textarea: use `label`. */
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

  /** Checks validity and, when invalid, shows the browser's message on the textarea. */
  reportValidity(): boolean {
    return this.#form.reportValidity();
  }

  /** Selects all the text, as `HTMLTextAreaElement.select()`. */
  select(): void {
    this.#textarea.select();
  }

  /** Selects a range of the text, as `HTMLTextAreaElement.setSelectionRange()`. */
  setSelectionRange(start: number, end: number, direction?: 'forward' | 'backward' | 'none'): void {
    this.#textarea.setSelectionRange(start, end, direction);
  }

  // ---- Lifecycle ----

  override attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null,
  ): void {
    if ((FORWARDED_GLOBALS as readonly string[]).includes(name)) {
      this.#forwardGlobals();
      return;
    }
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  connectedCallback(): void {
    this.#defaultValue ??= this.#textarea.value;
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

  /** Writes the current props into the inner textarea and label. */
  protected override update(changed: ReadonlySet<keyof typeof textareaProps>): void {
    const textarea = this.#textarea;
    if (changed.has('value')) textarea.value = this.getAttribute('value') ?? '';
    textarea.disabled = this.#form.isDisabled;
    textarea.required = this.required;
    textarea.readOnly = this.readonly;
    for (const key of TEXTAREA_ATTRIBUTES) {
      const value = this[key];
      if (value) textarea.setAttribute(key, value);
      else textarea.removeAttribute(key);
    }

    // Sizing: `rows` for the native height (and the fallback), and the custom properties the
    // HTML/CSS layer turns into the minimum and maximum height.
    const rows = positiveInteger(this.rows) ?? KPZI_TEXTAREA_DEFAULT_ROWS;
    textarea.rows = rows;
    textarea.style.setProperty('--kpzi-textarea-rows', String(rows));
    const maxRows = positiveInteger(this.maxRows);
    if (maxRows === undefined) textarea.style.removeProperty('--kpzi-textarea-max-rows');
    else textarea.style.setProperty('--kpzi-textarea-max-rows', String(Math.max(maxRows, rows)));

    // The same classes plain-HTML users put on the wrapper (HTML/CSS layer).
    this.#field.classList.toggle('kpzi-textarea--resize-none', this.resize === 'none');
    this.#field.classList.toggle('kpzi-textarea--auto-grow', this.autoGrow);

    this.#label.textContent = this.label;
    this.#syncForm();
  }

  #forwardGlobals(): void {
    for (const name of FORWARDED_GLOBALS) {
      const value = this.getAttribute(name);
      if (value === null) this.#textarea.removeAttribute(name);
      else this.#textarea.setAttribute(name, value);
    }
  }

  #syncForm(): void {
    const value = this.#textarea.value;
    this.#form.setFormValue(value, value);
    this.#form.sync({ helper: this.helper, error: this.error });
  }

  #warnMissingLabel(): void {
    const tag = this.localName;
    if (!this.isConnected || this.label || this.#form.externalLabel || warnedMissingLabel.has(tag))
      return;
    warnedMissingLabel.add(tag);
    console.warn(
      `<${tag}>: set the \`label\` attribute. It is the visible label and the textarea's accessible name.`,
      this,
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-textarea': KpziTextarea;
  }
}
