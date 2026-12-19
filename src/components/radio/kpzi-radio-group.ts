import { KpziElement, bool, oneOf, str, warnHostAriaLabel } from '../../core';
import { RADIO_GROUP_ORIENTATIONS, radioGroupHostStyles, radioStyles } from './kpzi-radio.css';
import {
  KPZI_RADIO_GROUP_TAG,
  KPZI_RADIO_TAG,
  applyGroupState,
  radioChanged,
  radioControl,
  radioValueOf,
  selectByUser,
} from './radio-internals';
import type { RadioGroupLink, RadioLink } from './radio-internals';

export type KpziRadioGroupOrientation = (typeof RADIO_GROUP_ORIENTATIONS)[number];

export const KPZI_RADIO_GROUP_DEFAULT_ORIENTATION: KpziRadioGroupOrientation = 'vertical';

/**
 * The public attribute/property API of `<kpzi-radio-group>`. Each key is a reflecting property;
 * its attribute is the kebab-case form. The React adapter props and the JSX attribute types are
 * derived from this object, so add or change props here only.
 */
export const radioGroupProps = {
  /**
   * The selected radio's `value`; empty when none is selected. Reflects: the user selecting a
   * radio updates the attribute. Setting it selects the radio with that value, or none when no
   * radio matches. Without the attribute, a child `<kpzi-radio checked>` sets it on connection.
   * The value when the group was first connected is what a form reset restores.
   */
  value: str(),
  /** Form field name. The selected value is submitted under it. */
  name: str(),
  /** A radio must be selected for the form to be valid (`valueMissing`). */
  required: bool(),
  /** Disables every radio in the group. A disabled ancestor `<fieldset>` disables it too. */
  disabled: bool(),
  /**
   * The visible group label, rendered as the `<legend>`: the question the radios answer. It is
   * the radio group's accessible name. Required.
   */
  label: str(),
  /** Helper text after the radios, linked with `aria-describedby`. Hidden while `error` is set. */
  helper: str(),
  /**
   * Error message after the radios. Non-empty: error style on every radio, `aria-invalid="true"`,
   * linked with `aria-describedby`, and the group is invalid (`customError`) with this message.
   */
  error: str(),
  /** `vertical` (default) stacks the radios; `horizontal` puts them side by side, wrapping. */
  orientation: oneOf(RADIO_GROUP_ORIENTATIONS, KPZI_RADIO_GROUP_DEFAULT_ORIENTATION),
};

type Radio = HTMLElement & Partial<RadioLink>;

const isUpgraded = (radio: Radio): radio is HTMLElement & RadioLink => applyGroupState in radio;

const isEnabled = (radio: Element): boolean => !radio.hasAttribute('disabled');

/** Not hidden with the `hidden` attribute: rendered, counted in the set size. */
const isShown = (radio: Element): boolean => !radio.hasAttribute('hidden');

/** Can be the Tab stop or an arrow-key target: enabled and shown, as for native radios. */
const isAvailable = (radio: Element): boolean => isEnabled(radio) && isShown(radio);

/** Arrow keys and the step they take: +1 next, -1 previous (left to right). */
const ARROW_STEPS: Readonly<Record<string, number>> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
};

// The browser's own, localised message for a required radio group with nothing selected.
let valueMissingMessage: string | undefined;
const nativeValueMissingMessage = (): string => {
  if (valueMissingMessage === undefined) {
    const probe = document.createElement('input');
    probe.type = 'radio';
    probe.required = true;
    valueMissingMessage = probe.validationMessage || 'Select one of these options.';
  }
  return valueMissingMessage;
};

let ids = 0;

/**
 * `<kpzi-radio-group>`: a form-associated group of `<kpzi-radio>` options, of which the user
 * selects exactly one.
 *
 * Native radios in separate shadow roots do not group, so this element owns the behaviour: the
 * selection and its form value, roving focus (one Tab stop), arrow-key navigation (next and
 * previous flip right-to-left), validity, reset and the disabled state. It renders a
 * `<fieldset role="radiogroup">` named by its `<legend>` (the `label`) around the slotted radios.
 * Visuals come from the HTML/CSS layer (`radio.css`), the same `.kpzi-radio-group` markup as
 * plain HTML.
 *
 * @slot - The `<kpzi-radio>` options. Other content is allowed (for example a wrapper), but radios
 *   inside a nested group belong to that group.
 * @csspart group - The inner `<fieldset class="kpzi-radio-group">`.
 * @csspart legend - The `<legend>` with the `label` text.
 * @csspart helper - Helper text (hidden when empty or while `error` is set).
 * @csspart error - Error text (hidden when empty).
 * @fires input - Bubbles and composed, from the host, when the user selects a radio.
 * @fires change - Bubbles and composed, from the host, after `input`, when the user selects a
 *   radio. Not fired for changes made from code.
 */
export class KpziRadioGroup
  extends KpziElement({
    props: radioGroupProps,
    styles: [radioStyles, radioGroupHostStyles],
  })
  implements RadioGroupLink
{
  static formAssociated = true;

  readonly #internals: ElementInternals;
  readonly #fieldset: HTMLFieldSetElement;
  readonly #legend: HTMLLegendElement;
  readonly #helper: HTMLDivElement;
  readonly #error: HTMLDivElement;
  #formDisabled = false;
  #defaultValue: string | undefined;
  /** Set on first connection, once the initial selection has been read from the radios. */
  #initialised = false;
  /**
   * `hidden` is not part of the radio's prop schema, so a radio cannot report it. A hidden radio
   * must not be the Tab stop or counted in "2 of 3", so the group watches the attribute itself.
   */
  readonly #hiddenObserver = new MutationObserver(() => this.update());

  constructor() {
    super();
    const id = ++ids;

    const fieldset = document.createElement('fieldset');
    fieldset.setAttribute('part', 'group');
    // A fieldset is a "group"; radiogroup is an allowed role on it and tells assistive technology
    // that one option is selected with the arrow keys.
    fieldset.setAttribute('role', 'radiogroup');

    const legend = document.createElement('legend');
    legend.className = 'kpzi-radio-group__legend';
    legend.setAttribute('part', 'legend');
    legend.id = `kpzi-radio-group-legend-${id}`;
    fieldset.setAttribute('aria-labelledby', legend.id);

    const helper = document.createElement('div');
    helper.className = 'kpzi-radio-group__helper';
    helper.setAttribute('part', 'helper');
    helper.id = `kpzi-radio-group-helper-${id}`;

    const error = document.createElement('div');
    error.className = 'kpzi-radio-group__error';
    error.setAttribute('part', 'error');
    error.id = `kpzi-radio-group-error-${id}`;

    fieldset.append(legend, document.createElement('slot'), helper, error);
    this.renderRoot.append(fieldset);

    this.#internals = this.attachInternals();
    this.#fieldset = fieldset;
    this.#legend = legend;
    this.#helper = helper;
    this.#error = error;

    this.addEventListener('keydown', this.#onKeydown);

    this.updateAll();
  }

  // ---- Properties ----
  // Schema props (value, name, required, disabled, label, helper, error, orientation) are
  // generated from `radioGroupProps` by KpziElement.

  /**
   * The value a form reset restores: `value` when the group was first connected (from its
   * attribute or a `checked` radio). Setting it changes what reset restores, not the selection.
   */
  get defaultValue(): string {
    return this.#defaultValue ?? this.value;
  }

  set defaultValue(value: string) {
    this.#defaultValue = String(value ?? '');
  }

  /** The radios that belong to this group, in document order. */
  get radios(): HTMLElement[] {
    return [...this.querySelectorAll<HTMLElement>(KPZI_RADIO_TAG)].filter(
      (radio) => radio.closest(KPZI_RADIO_GROUP_TAG) === this,
    );
  }

  /** The form owner, as for native controls. */
  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }

  /** `<label>` elements associated with the host. Prefer `label` (the legend) for the name. */
  get labels(): NodeList {
    return this.#internals.labels;
  }

  get validity(): ValidityState {
    return this.#internals.validity;
  }

  get validationMessage(): string {
    return this.#internals.validationMessage;
  }

  get willValidate(): boolean {
    return this.#internals.willValidate;
  }

  checkValidity(): boolean {
    return this.#internals.checkValidity();
  }

  /** Checks validity and, when invalid, shows the browser's message on the focusable radio. */
  reportValidity(): boolean {
    return this.#internals.reportValidity();
  }

  /** Focuses the group's Tab stop: the selected radio, or the first enabled one. */
  override focus(options?: FocusOptions): void {
    this.#tabStop(this.radios)?.focus(options);
  }

  // ---- Lifecycle ----

  connectedCallback(): void {
    warnHostAriaLabel(this);
    if (!this.hasAttribute('value')) {
      // As native markup: the last radio with a `checked` attribute wins. Attributes, not
      // properties, so it works before the radios are upgraded.
      const checked = this.radios.filter((radio) => radio.hasAttribute('checked')).pop();
      if (checked) this.value = radioValueOf(checked);
    }
    this.#defaultValue ??= this.value;
    this.#initialised = true;
    this.#hiddenObserver.observe(this, {
      subtree: true,
      attributes: true,
      attributeFilter: ['hidden'],
    });
    this.update();
  }

  disconnectedCallback(): void {
    this.#hiddenObserver.disconnect();
  }

  formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.update();
  }

  formResetCallback(): void {
    this.value = this.defaultValue;
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.value = typeof state === 'string' ? state : '';
  }

  // ---- Radio protocol ----

  [selectByUser](radio: HTMLElement): void {
    const value = radioValueOf(radio);
    if (this.#isDisabled || !isEnabled(radio) || this.value === value) {
      // Nothing to change; put the inner input back in step with the group.
      this.update();
      return;
    }
    this.value = value;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  [radioChanged](
    radio: HTMLElement,
    change: 'connected' | 'disconnected' | 'checked' | 'other',
  ): void {
    const value = radioValueOf(radio);
    if (change === 'connected' && radio.hasAttribute('checked') && !this.value) {
      // A checked radio added to a group with no selection selects itself.
      this.value = value;
    } else if (change === 'checked') {
      if (radio.hasAttribute('checked')) this.value = value;
      else if (this.value === value) this.value = '';
    }
    this.update();
  }

  // ---- Internals ----

  get #isDisabled(): boolean {
    return this.hasAttribute('disabled') || this.#formDisabled;
  }

  /** The selected radio, the first one whose value is the group's value. */
  #selected(radios: HTMLElement[]): HTMLElement | undefined {
    const value = this.value;
    return value ? radios.find((radio) => radioValueOf(radio) === value) : undefined;
  }

  /**
   * The one radio in the Tab order: the selected one if enabled and shown, else the first enabled
   * and shown one. A hidden Tab stop would take the whole group out of the Tab order.
   */
  #tabStop(radios: HTMLElement[]): HTMLElement | undefined {
    const selected = this.#selected(radios);
    return selected && isAvailable(selected) ? selected : radios.find(isAvailable);
  }

  #onKeydown = (event: KeyboardEvent): void => {
    const step = ARROW_STEPS[event.key];
    if (step === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
    const current = (event.target as Element).closest?.<HTMLElement>(KPZI_RADIO_TAG);
    if (!current || this.#isDisabled) return;
    const radios = this.radios;
    const index = radios.indexOf(current);
    if (index < 0) return;
    event.preventDefault();

    // Left and Right follow the reading direction: Right is "previous" right-to-left.
    const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    const rtl = getComputedStyle(current).direction === 'rtl';
    const delta = horizontal && rtl ? -step : step;

    // Next available radio in that direction, wrapping around; none when every other is disabled
    // or hidden. A radio that cannot take focus (hidden by CSS, inert) is skipped too, as native,
    // so the selection never moves to a radio the user cannot see.
    for (let offset = 1; offset < radios.length; offset++) {
      const n = radios.length;
      const next = radios[(((index + delta * offset) % n) + n) % n];
      if (!isAvailable(next)) continue;
      next.focus();
      if (!next.matches(':focus-within')) continue;
      this[selectByUser](next);
      return;
    }
  };

  /** Writes the group's state into its shadow DOM and its radios. Cheap and idempotent. */
  protected override update(): void {
    const radios = this.radios;
    const disabled = this.#isDisabled;
    const error = this.error;
    const helper = this.helper;
    const label = this.label;
    const selected = this.#selected(radios);
    const tabStop = this.#tabStop(radios);
    // "2 of 3" counts the radios the user can see; a hidden radio has no position.
    const shown = radios.filter(isShown);

    radios.forEach((radio: Radio) => {
      // Before the first connection the radios' `checked` attributes are still the initial
      // selection, which `connectedCallback` reads; do not overwrite them yet (React sets the
      // group's props after appending its children, before connecting).
      if (!this.#initialised || !isUpgraded(radio)) return;
      radio[applyGroupState]({
        checked: radio === selected,
        groupDisabled: disabled,
        tabbable: radio === tabStop,
        invalid: Boolean(error),
        position: shown.indexOf(radio) + 1,
        size: isShown(radio) ? shown.length : 0,
      });
    });

    const fieldset = this.#fieldset;
    fieldset.className = `kpzi-radio-group kpzi-radio-group--${this.orientation}`;
    fieldset.disabled = disabled;
    if (this.required) fieldset.setAttribute('aria-required', 'true');
    else fieldset.removeAttribute('aria-required');

    this.#legend.textContent = label;
    this.#legend.hidden = !label;

    // Descriptions: the error replaces the helper; only the visible one is linked.
    this.#error.textContent = error;
    this.#error.hidden = !error;
    this.#helper.textContent = helper;
    this.#helper.hidden = Boolean(error) || !helper;
    const description = error ? this.#error : helper ? this.#helper : null;
    if (description) fieldset.setAttribute('aria-describedby', description.id);
    else fieldset.removeAttribute('aria-describedby');
    // "false", not absent, until the app sets an error (#80), as in the shared form controls.
    fieldset.setAttribute('aria-invalid', error ? 'true' : 'false');

    // Form value: the selected value, unless the group or that radio is disabled (as native).
    const submitted = selected && !disabled && isEnabled(selected) ? this.value : null;
    this.#internals.setFormValue(submitted, this.value);

    // Validity. Native constraint errors are not shown (#80); only an app-set `error` is.
    const anchor = tabStop && isUpgraded(tabStop) ? tabStop[radioControl] : undefined;
    const valueMissing = this.required && !disabled && !selected;
    if (!valueMissing && !error) {
      this.#internals.setValidity({});
    } else {
      this.#internals.setValidity(
        { valueMissing, customError: Boolean(error) },
        error || nativeValueMissingMessage(),
        anchor,
      );
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-radio-group': KpziRadioGroup;
  }
}
