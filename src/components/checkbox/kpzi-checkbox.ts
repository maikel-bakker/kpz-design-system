import { FormControlController, KpziElement, bool, setFormAttribute, str } from '../../core';
import { checkboxHostStyles, checkboxStyles } from './kpzi-checkbox.css';
import { checkboxChanged, checkboxDisabled, checkboxGroupState } from './checkbox-group-internals';
import type { CheckboxGroupLink, CheckboxGroupState } from './checkbox-group-internals';

/** Submitted when the checkbox is checked and has no `value`, as for a native checkbox. */
export const KPZI_CHECKBOX_DEFAULT_VALUE = 'on';

/**
 * The public attribute/property API of `<kpzi-checkbox>`. Each key is a reflecting property; its
 * attribute is the kebab-case form. The React adapter props and the JSX attribute types are
 * derived from this object, so add or change props here only.
 */
export const checkboxProps = {
  /**
   * Current checked state. Reflects: the user toggling the box updates the attribute. The value
   * the attribute had when the element was first connected is the default that a form reset
   * restores (`defaultChecked`).
   */
  checked: bool(),
  /**
   * Mixed state, shown as a dash, for a parent of partly checked children. Reflects, unlike the
   * native property, so it can be set in markup and from the React adapter. The user toggling
   * the box clears it. It does not change what is submitted.
   */
  indeterminate: bool(),
  /** Disables the checkbox. A disabled ancestor `<fieldset>` disables it too. */
  disabled: bool(),
  /** The box must be checked for the form to be valid (`valueMissing`). */
  required: bool(),
  /** Form field name. Submitted only while checked. */
  name: str(),
  /** Submitted with `name` while checked. Default `on`. */
  value: str(KPZI_CHECKBOX_DEFAULT_VALUE),
  /** Helper text under the label, linked with `aria-describedby`. Hidden while `error` is set. */
  helper: str(),
  /**
   * Error message under the label. Non-empty: error style, `aria-invalid="true"`, linked with
   * `aria-describedby`, and the element is invalid (`customError`) with this message.
   */
  error: str(),
  /**
   * Accessible-name override, applied as the inner input's `aria-label`. Prefer visible slotted
   * text; when used, start with the visible text (WCAG 2.5.3 Label in Name).
   */
  label: str(),
};

/**
 * `<kpzi-checkbox>`: a form-associated checkbox wrapping a native `<input type="checkbox">`.
 *
 * Visuals come from the HTML/CSS layer (`checkbox.css`): the shadow root renders the same
 * `.kpzi-checkbox` markup as plain HTML and adopts that stylesheet. This class adds behaviour
 * only; the form plumbing is the shared `FormControlController`.
 *
 * @slot - Visible label text. Provides the accessible name unless `label` is set.
 * @csspart container - The inner `<label class="kpzi-checkbox">` row.
 * @csspart input - The inner native `<input type="checkbox">` (the box).
 * @csspart label - Wrapper around the default slot.
 * @csspart helper - Helper text (hidden when empty or while `error` is set).
 * @csspart error - Error text (hidden when empty).
 * @cssstate disabled - Effectively disabled, including by a checkbox group.
 * @fires input - Native, composed: bubbles from the host when the user toggles the box.
 * @fires change - Re-dispatched from the host (bubbles, composed) when the user toggles the box.
 */
export class KpziCheckbox extends KpziElement({
  props: checkboxProps,
  styles: [checkboxStyles, checkboxHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;

  readonly #input: HTMLInputElement;
  readonly #form: FormControlController;
  #defaultChecked: boolean | undefined;
  #group: (HTMLElement & CheckboxGroupLink) | null = null;
  #groupState: CheckboxGroupState = { disabled: false, invalid: false, name: '' };

  constructor() {
    super();

    const row = document.createElement('label');
    row.className = 'kpzi-checkbox';
    row.setAttribute('part', 'container');

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.className = 'kpzi-checkbox__input';
    input.setAttribute('part', 'input');

    const text = document.createElement('span');
    text.className = 'kpzi-checkbox__label';
    text.setAttribute('part', 'label');
    text.append(document.createElement('slot'));

    row.append(input, text);

    const helper = document.createElement('div');
    helper.className = 'kpzi-checkbox__helper';
    helper.setAttribute('part', 'helper');

    const error = document.createElement('div');
    error.className = 'kpzi-checkbox__error';
    error.setAttribute('part', 'error');

    this.renderRoot.append(row, helper, error);
    this.#input = input;

    this.#form = new FormControlController(this, {
      internals: this.attachInternals(),
      control: input,
      helper,
      error,
      label: text,
      // Runs before host listeners see `input` or `change`, so they read the new state.
      // `checked` first: each assignment re-renders the input from the props.
      onControlEvent: () => {
        this.checked = input.checked;
        this.indeterminate = false;
      },
    });

    this.#form.submitOnEnter(input);

    this.updateAll();
  }

  // ---- Properties ----
  // Schema props (checked, indeterminate, disabled, required, name, value, helper, error, label)
  // are generated from `checkboxProps` by KpziElement.

  /**
   * The state a form reset restores: the `checked` attribute when the element was first
   * connected. Setting it changes what reset restores, not the current state.
   */
  get defaultChecked(): boolean {
    return this.#defaultChecked ?? this.checked;
  }

  set defaultChecked(value: boolean) {
    this.#defaultChecked = Boolean(value);
  }

  /** The form owner, as for native controls. */
  get form(): HTMLFormElement | null {
    return this.#form.form;
  }

  set form(id: string | null | undefined) {
    setFormAttribute(this, id);
  }

  /** `<label>` elements associated with the host. */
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
    return !this.#groupState.disabled && this.#form.willValidate;
  }

  checkValidity(): boolean {
    return this.#form.checkValidity();
  }

  /** Checks validity and, when invalid, shows the browser's message on the box. */
  reportValidity(): boolean {
    return this.#form.reportValidity();
  }

  // ---- Lifecycle ----

  connectedCallback(): void {
    this.#defaultChecked ??= this.checked;
    this.#form.connected();
    this.#group = this.closest('kpzi-checkbox-group');
    this.#group?.[checkboxChanged]?.();
  }

  disconnectedCallback(): void {
    const group = this.#group;
    this.#group = null;
    this.#groupState = { disabled: false, invalid: false, name: '' };
    this.update();
    group?.[checkboxChanged]?.();
  }

  formDisabledCallback(disabled: boolean): void {
    this.#form.setFormDisabled(disabled);
    this.update();
    this.#group?.[checkboxChanged]?.();
  }

  formResetCallback(): void {
    // As native: back to the default checked state; `indeterminate` is left as it is.
    this.checked = this.defaultChecked;
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.checked = state === 'checked';
  }

  // ---- Internals ----

  [checkboxGroupState](state: CheckboxGroupState): void {
    if (
      state.disabled === this.#groupState.disabled &&
      state.invalid === this.#groupState.invalid &&
      state.name === this.#groupState.name
    )
      return;
    this.#groupState = state;
    this.update();
  }

  get [checkboxDisabled](): boolean {
    return this.#form.isDisabled || this.#groupState.disabled;
  }

  /** Writes the current state into the inner input. Cheap and idempotent, so it ignores `changed`. */
  protected override update(changed?: ReadonlySet<keyof typeof checkboxProps>): void {
    const input = this.#input;
    input.checked = this.checked;
    input.indeterminate = this.indeterminate;
    input.disabled = this[checkboxDisabled];
    input.required = this.required;
    // Native :disabled cannot cross from the group's shadow fieldset to this host.
    const states = this.#form.internals.states;
    if (input.disabled) states?.add('disabled');
    else states?.delete('disabled');

    const label = this.label;
    if (label) input.setAttribute('aria-label', label);
    else input.removeAttribute('aria-label');

    let value: string | FormData | null = this.checked && !input.disabled ? this.value : null;
    if (value !== null && !this.name && this.#groupState.name) {
      const entries = new FormData();
      entries.append(this.#groupState.name, value);
      value = entries;
    }
    this.#form.setFormValue(value, this.checked ? 'checked' : 'unchecked');
    this.#form.sync({ helper: this.helper, error: this.error });
    if (this.#groupState.disabled) this.#form.internals.setValidity({});
    if (this.#groupState.invalid) input.setAttribute('aria-invalid', 'true');
    if (changed) this.#group?.[checkboxChanged]?.();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-checkbox': KpziCheckbox;
  }
}
