import { FormControlController, KpziElement, bool, oneOf, setFormAttribute, str } from '../../core';
import { SWITCH_LABEL_POSITIONS, switchHostStyles, switchStyles } from './kpzi-switch.css';

export type KpziSwitchLabelPosition = (typeof SWITCH_LABEL_POSITIONS)[number];

/** Submitted when the switch is on and has no `value`, as for a native checkbox. */
export const KPZI_SWITCH_DEFAULT_VALUE = 'on';

/** The label follows the switch by default. */
export const KPZI_SWITCH_DEFAULT_LABEL_POSITION: KpziSwitchLabelPosition = 'end';

/**
 * The public attribute/property API of `<kpzi-switch>`. Each key is a reflecting property; its
 * attribute is the kebab-case form. The React adapter props and the JSX attribute types are
 * derived from this object, so add or change props here only.
 */
export const switchProps = {
  /**
   * Current state: on when true. Reflects: the user toggling the switch updates the attribute.
   * The value the attribute had when the element was first connected is the default that a form
   * reset restores (`defaultChecked`).
   */
  checked: bool(),
  /** Disables the switch. A disabled ancestor `<fieldset>` disables it too. */
  disabled: bool(),
  /** The switch must be on for the form to be valid (`valueMissing`). Rarely right for a switch. */
  required: bool(),
  /** Form field name. Submitted only while on. */
  name: str(),
  /** Submitted with `name` while on. Default `on`. */
  value: str(KPZI_SWITCH_DEFAULT_VALUE),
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
  /**
   * Which side of the switch the label is on. `end` (default): switch first, label after it.
   * `start`: label first and the switch at the inline end of a full-width row, for settings
   * lists. Invalid values fall back to `end`.
   */
  labelPosition: oneOf(SWITCH_LABEL_POSITIONS, KPZI_SWITCH_DEFAULT_LABEL_POSITION),
};

/**
 * `<kpzi-switch>`: a form-associated on/off switch wrapping a native
 * `<input type="checkbox" role="switch">`.
 *
 * Visuals come from the HTML/CSS layer (`switch.css`): the shadow root renders the same
 * `.kpzi-switch` markup as plain HTML and adopts that stylesheet. This class adds behaviour only;
 * the form plumbing is the shared `FormControlController`.
 *
 * @slot - Visible label text. Provides the accessible name unless `label` is set.
 * @csspart container - The inner `<label class="kpzi-switch">` row.
 * @csspart input - The inner native `<input type="checkbox" role="switch">` (the track and handle).
 * @csspart label - Wrapper around the default slot.
 * @csspart helper - Helper text (hidden when empty or while `error` is set).
 * @csspart error - Error text (hidden when empty).
 * @fires input - Native, composed: bubbles from the host when the user toggles the switch.
 * @fires change - Re-dispatched from the host (bubbles, composed) when the user toggles the switch.
 */
export class KpziSwitch extends KpziElement({
  props: switchProps,
  styles: [switchStyles, switchHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;

  readonly #row: HTMLLabelElement;
  readonly #input: HTMLInputElement;
  readonly #form: FormControlController;
  #defaultChecked: boolean | undefined;

  constructor() {
    super();

    const row = document.createElement('label');
    row.setAttribute('part', 'container');

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('role', 'switch');
    input.className = 'kpzi-switch__input';
    input.setAttribute('part', 'input');

    const text = document.createElement('span');
    text.className = 'kpzi-switch__label';
    text.setAttribute('part', 'label');
    text.append(document.createElement('slot'));

    row.append(input, text);

    const helper = document.createElement('div');
    helper.className = 'kpzi-switch__helper';
    helper.setAttribute('part', 'helper');

    const error = document.createElement('div');
    error.className = 'kpzi-switch__error';
    error.setAttribute('part', 'error');

    this.renderRoot.append(row, helper, error);
    this.#row = row;
    this.#input = input;

    this.#form = new FormControlController(this, {
      internals: this.attachInternals(),
      control: input,
      helper,
      error,
      label: text,
      // Runs before host listeners see `input` or `change`, so they read the new state.
      onControlEvent: () => {
        this.checked = input.checked;
      },
    });

    this.#form.submitOnEnter(input);

    this.updateAll();
  }

  // ---- Properties ----
  // Schema props (checked, disabled, required, name, value, helper, error, label, labelPosition)
  // are generated from `switchProps` by KpziElement.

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
    return this.#form.willValidate;
  }

  checkValidity(): boolean {
    return this.#form.checkValidity();
  }

  /** Checks validity and, when invalid, shows the browser's message on the switch. */
  reportValidity(): boolean {
    return this.#form.reportValidity();
  }

  // ---- Lifecycle ----

  connectedCallback(): void {
    this.#defaultChecked ??= this.checked;
    this.#form.connected();
  }

  formDisabledCallback(disabled: boolean): void {
    this.#form.setFormDisabled(disabled);
    this.update();
  }

  formResetCallback(): void {
    this.checked = this.defaultChecked;
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.checked = state === 'checked';
  }

  // ---- Internals ----

  /** Writes the current state into the shadow DOM. Cheap and idempotent, so it ignores `changed`. */
  protected override update(): void {
    // The same classes plain-HTML users put on the <label> (HTML/CSS layer); the bare block is
    // the default label position.
    this.#row.className =
      this.labelPosition === 'start' ? 'kpzi-switch kpzi-switch--label-start' : 'kpzi-switch';

    const input = this.#input;
    input.checked = this.checked;
    input.disabled = this.#form.isDisabled;
    input.required = this.required;

    const label = this.label;
    if (label) input.setAttribute('aria-label', label);
    else input.removeAttribute('aria-label');

    this.#form.setFormValue(this.checked ? this.value : null, this.checked ? 'checked' : 'off');
    this.#form.sync({ helper: this.helper, error: this.error });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-switch': KpziSwitch;
  }
}
