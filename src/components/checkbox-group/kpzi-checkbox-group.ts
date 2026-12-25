import {
  ExternalLabel,
  KpziElement,
  bool,
  num,
  oneOf,
  setFormAttribute,
  str,
  submitOnEnter,
  warnHostAriaLabel,
} from '../../core';
import {
  checkboxChanged,
  checkboxDisabled,
  checkboxGroupState,
} from '../checkbox/checkbox-group-internals';
import type { KpziCheckbox } from '../checkbox/kpzi-checkbox';
import { checkboxGroupHostStyles, checkboxGroupStyles } from './kpzi-checkbox-group.css';

/** Reflecting attributes for the checkbox group. */
export const checkboxGroupProps = {
  /** Question shown as the legend. */
  label: str(),
  /** Shared help, shown after the options. */
  helper: str(),
  /** Shared error, shown after the options and marking the options invalid. */
  error: str(),
  /** Require at least one enabled option. */
  required: bool(),
  /** Minimum enabled selections. */
  min: num(null),
  /** Maximum enabled selections. */
  max: num(null),
  /** Localised message used when fewer than `min` options are selected. */
  minMessage: str('Select more options.'),
  /** Localised message used when more than `max` options are selected. */
  maxMessage: str('Select fewer options.'),
  /** Arrange options vertically or horizontally. */
  orientation: oneOf(['vertical', 'horizontal'] as const, 'vertical'),
  /** Disable the group and its options. */
  disabled: bool(),
  /** Fallback form name for options without their own name. */
  name: str(),
  /** Show a parent checkbox that toggles the enabled options. */
  selectAll: bool(),
  /** Visible and accessible label for the parent checkbox. */
  selectAllLabel: str('Select all'),
};

let ids = 0;

/**
 * A named set of independently form-associated checkbox options.
 * @slot - The checkbox options.
 * @csspart group - Fieldset containing the options.
 * @csspart legend - The group label.
 * @csspart select-all - The parent checkbox.
 * @csspart helper - The group helper.
 * @csspart error - The group error.
 * @fires input - Bubbles and is composed when an option or select-all is toggled.
 * @fires change - Bubbles and is composed after an option or select-all is toggled.
 */
export class KpziCheckboxGroup extends KpziElement({
  props: checkboxGroupProps,
  styles: [checkboxGroupStyles, checkboxGroupHostStyles],
}) {
  static formAssociated = true;

  readonly #internals: ElementInternals;
  readonly #externalLabel: ExternalLabel;
  readonly #fieldset: HTMLFieldSetElement;
  readonly #legend: HTMLLegendElement;
  readonly #parent: HTMLInputElement;
  readonly #parentRow: HTMLLabelElement;
  readonly #parentLabel: HTMLSpanElement;
  readonly #helper: HTMLDivElement;
  readonly #error: HTMLDivElement;
  #formDisabled = false;
  readonly #observer = new MutationObserver(() => this.update());

  constructor() {
    super();
    const id = ++ids;
    this.#fieldset = document.createElement('fieldset');
    this.#fieldset.setAttribute('part', 'group');
    this.#legend = document.createElement('legend');
    this.#legend.className = 'kpzi-checkbox-group__legend';
    this.#legend.setAttribute('part', 'legend');
    this.#legend.id = `kpzi-checkbox-group-legend-${id}`;
    this.#fieldset.setAttribute('aria-labelledby', this.#legend.id);
    this.#parentRow = document.createElement('label');
    this.#parentRow.className = 'kpzi-checkbox';
    this.#parent = document.createElement('input');
    this.#parent.type = 'checkbox';
    this.#parent.className = 'kpzi-checkbox__input';
    this.#parent.setAttribute('part', 'select-all');
    this.#parentLabel = document.createElement('span');
    this.#parentLabel.className = 'kpzi-checkbox__label';
    this.#parentRow.append(this.#parent, this.#parentLabel);
    this.#helper = document.createElement('div');
    this.#helper.className = 'kpzi-checkbox-group__helper';
    this.#helper.setAttribute('part', 'helper');
    this.#helper.id = `kpzi-checkbox-group-helper-${id}`;
    this.#error = document.createElement('div');
    this.#error.className = 'kpzi-checkbox-group__error';
    this.#error.setAttribute('part', 'error');
    this.#error.id = `kpzi-checkbox-group-error-${id}`;
    this.#fieldset.append(
      this.#legend,
      this.#parentRow,
      document.createElement('slot'),
      this.#helper,
      this.#error,
    );
    this.renderRoot.append(this.#fieldset);
    this.#internals = this.attachInternals();
    this.#externalLabel = new ExternalLabel(this, {
      internals: this.#internals,
      target: this.#fieldset,
      own: this.#legend,
      activate: () => this.focus(),
    });
    submitOnEnter(this.#parent, () => this.form);
    this.#parent.addEventListener('input', () => {
      const checked = this.#parent.checked;
      for (const checkbox of this.checkboxes) {
        if (!checkbox[checkboxDisabled]) checkbox.checked = checked;
      }
      this.update();
    });
    this.#parent.addEventListener('change', () => {
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    });
    this.updateAll();
  }

  /** Options belonging to this group, excluding nested groups. */
  get checkboxes(): KpziCheckbox[] {
    return [...this.querySelectorAll<KpziCheckbox>('kpzi-checkbox')].filter(
      (box) => box.closest('kpzi-checkbox-group') === this,
    );
  }
  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }
  set form(id: string | null | undefined) {
    setFormAttribute(this, id);
  }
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
  reportValidity(): boolean {
    return this.#internals.reportValidity();
  }
  override focus(options?: FocusOptions): void {
    this.checkboxes.find((box) => !box[checkboxDisabled])?.focus(options);
  }

  connectedCallback(): void {
    warnHostAriaLabel(this);
    this.#externalLabel.connected();
    this.#observer.observe(this, { childList: true, subtree: true });
    this.update();
  }
  disconnectedCallback(): void {
    this.#observer.disconnect();
  }
  formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.update();
  }
  formResetCallback(): void {
    // Child controls restore themselves; run after their reset callbacks.
    queueMicrotask(() => this.update());
  }
  [checkboxChanged](): void {
    this.update();
  }

  protected override update(): void {
    const disabled = this.disabled || this.#formDisabled;
    const boxes = this.checkboxes;
    for (const box of boxes) {
      if (checkboxGroupState in box) {
        box[checkboxGroupState]({ disabled, invalid: Boolean(this.error), name: this.name });
      }
    }
    const enabled = boxes.filter((box) => !box[checkboxDisabled]);
    const count = enabled.filter((box) => box.checked).length;
    this.#fieldset.className = `kpzi-checkbox-group kpzi-checkbox-group--${this.orientation}`;
    this.#fieldset.disabled = disabled;
    this.#legend.textContent = this.label;
    this.#externalLabel.sync();
    this.#parentRow.hidden = !this.selectAll;
    this.#parentLabel.textContent = this.selectAllLabel;
    this.#parent.disabled = disabled || enabled.length === 0;
    this.#parent.checked = enabled.length > 0 && count === enabled.length;
    this.#parent.indeterminate = count > 0 && count < enabled.length;
    if (this.#parent.indeterminate) this.#parent.setAttribute('aria-checked', 'mixed');
    else this.#parent.removeAttribute('aria-checked');
    this.#parent.setAttribute('aria-invalid', this.error ? 'true' : 'false');
    this.#helper.textContent = this.helper;
    this.#error.textContent = this.error;
    this.#helper.hidden = !this.helper || Boolean(this.error);
    this.#error.hidden = !this.error;
    const description = this.error ? this.#error : this.helper ? this.#helper : null;
    if (description) this.#fieldset.setAttribute('aria-describedby', description.id);
    else this.#fieldset.removeAttribute('aria-describedby');
    const missing = this.required && count === 0;
    const under = this.min !== null && count < this.min;
    const over = this.max !== null && count > this.max;
    if (disabled || (!missing && !under && !over && !this.error)) {
      this.#internals.setValidity({});
    } else {
      const probe = document.createElement('input');
      probe.type = 'checkbox';
      probe.required = true;
      this.#internals.setValidity(
        { valueMissing: missing, customError: Boolean(this.error) || under || over },
        this.error ||
          (missing ? probe.validationMessage : under ? this.minMessage : this.maxMessage),
        enabled[0]?.shadowRoot?.querySelector('input') ?? undefined,
      );
    }
    this.#internals.setFormValue(null);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-checkbox-group': KpziCheckboxGroup;
  }
}
