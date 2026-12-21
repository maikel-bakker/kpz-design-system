import { KpziElement, bool, str } from '../../core';
import { segmentedButtonHostStyles, segmentedButtonStyles } from './kpzi-segmented-button.css';
import type { KpziSegment } from './kpzi-segment';

export const segmentedButtonProps = {
  /** Required group name, rendered as the fieldset legend. */
  label: str(),
  /** Visually hides the legend while retaining the accessible group name. */
  labelHidden: bool(),
  /** Uses checkbox semantics and permits zero or more selected segments. */
  multiple: bool(),
  /** Space-separated selected values in multiple mode, or the selected value in single mode. */
  value: str(),
  /** Form field name. */
  name: str(),
  /** Disables the whole group. */
  disabled: bool(),
  /** Requires at least one segment in the form. */
  required: bool(),
};

type Segment = KpziSegment;

/** A form-associated segmented control with native radio or checkbox semantics. */
export class KpziSegmentedButton extends KpziElement({
  props: segmentedButtonProps,
  styles: [segmentedButtonStyles, segmentedButtonHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;
  readonly #internals = this.attachInternals();
  readonly #fieldset: HTMLFieldSetElement;
  readonly #legend: HTMLLegendElement;
  #formDisabled = false;
  #defaultValue: string | undefined;
  readonly #bound = new Set<Segment>();
  readonly #childrenObserver = new MutationObserver(() => this.#sync());
  readonly #selectionObserver = new MutationObserver((records) => {
    if (this.multiple) return;
    const changed = records.find(
      (record): record is MutationRecord & { target: Segment } =>
        record.target instanceof HTMLElement &&
        record.target.localName === 'kpzi-segment' &&
        (record.target as Segment).selected,
    )?.target;
    if (changed && this.segments.filter((segment) => segment.selected).length > 1)
      this.#onSegmentInput(changed);
  });

  constructor() {
    super();
    const fieldset = document.createElement('fieldset');
    const legend = document.createElement('legend');
    const slot = document.createElement('slot');
    fieldset.className = 'kpzi-segmented-button__fieldset';
    legend.className = 'kpzi-segmented-button__legend';
    fieldset.append(legend, slot);
    this.renderRoot.append(fieldset);
    this.#fieldset = fieldset;
    this.#legend = legend;
    slot.addEventListener('slotchange', () => this.#sync());
    this.#childrenObserver.observe(this, { childList: true });
    this.#selectionObserver.observe(this, {
      attributes: true,
      subtree: true,
      attributeFilter: ['selected'],
    });
    document.addEventListener('kpzi-segment-user-input', this.#onDocumentUserInput);
    document.addEventListener('click', this.#onDocumentClick, true);
    this.addEventListener('keydown', this.#onKeyDown);
    this.updateAll();
  }

  get segments(): Segment[] {
    return [...this.querySelectorAll<Segment>('kpzi-segment')].filter(
      (element): element is Segment => element.localName === 'kpzi-segment',
    );
  }

  handleSegmentInput(segment: Segment): void {
    this.#onSegmentInput(segment);
  }

  get form(): HTMLFormElement | null {
    return this.#internals.form;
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

  connectedCallback(): void {
    this.#defaultValue ??= this.value;
    this.#sync();
  }

  disconnectedCallback(): void {
    document.removeEventListener('kpzi-segment-user-input', this.#onDocumentUserInput);
    document.removeEventListener('click', this.#onDocumentClick, true);
  }

  formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.#sync();
  }

  formResetCallback(): void {
    this.value = this.#defaultValue ?? '';
    this.#sync(false);
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.value = typeof state === 'string' ? state : '';
    this.#sync(false);
  }

  protected override update(): void {
    this.#sync();
  }

  #sync = (fromValue = true): void => {
    const segments = this.segments;
    for (const segment of segments) {
      if (this.#bound.has(segment)) continue;
      this.#bound.add(segment);
      segment.setUserInputHandler(() => this.#onSegmentInput(segment));
    }
    const enabled = segments.filter((segment) => !segment.disabled);
    const multiple = this.multiple;
    const value = this.getAttribute('value') || '';
    const selected = multiple
      ? new Set(value.split(/\s+/).filter(Boolean))
      : new Set(value ? [value] : []);
    if (!value && !multiple) {
      const initial = segments.find((segment) => segment.selected && !segment.disabled);
      if (initial) selected.add(initial.value);
    }
    if (!multiple && selected.size > 1) {
      const first = [...selected][0];
      selected.clear();
      selected.add(first);
    }
    const current = segments.filter((segment) => selected.has(segment.value));
    if (fromValue)
      this.setAttribute('value', current.map((segment) => segment.value).join(multiple ? ' ' : ''));
    this.#legend.textContent = this.label;
    this.#legend.classList.toggle('kpzi-segmented-button__legend--hidden', this.labelHidden);
    this.#fieldset.disabled = this.#formDisabled || this.disabled;
    this.#fieldset.setAttribute('aria-label', this.label);
    const mode = multiple ? 'multiple' : 'single';
    const tabStop = current.find((segment) => !segment.disabled) ?? enabled[0];
    for (const segment of segments) {
      segment.selected = selected.has(segment.value);
      segment.setGroupState(
        mode,
        multiple || segment === tabStop,
        this.#formDisabled || this.disabled,
      );
    }
    if (this.name) {
      const formData = new FormData();
      for (const segment of segments.filter((item) => item.selected && !item.disabled))
        formData.append(this.name, segment.value || 'on');
      this.#internals.setFormValue(formData, this.value);
    } else this.#internals.setFormValue(null);
    const invalid =
      this.required && !segments.some((segment) => segment.selected && !segment.disabled);
    if (invalid)
      this.#internals.setValidity({ valueMissing: true }, 'Select an option.', tabStop?.control);
    else this.#internals.setValidity({});
  };

  #onSegmentInput = (source: Segment): void => {
    if (!this.multiple) {
      for (const segment of this.segments) segment.selected = segment === source;
      this.setAttribute('value', source.value);
    } else {
      this.setAttribute(
        'value',
        this.segments
          .filter((segment) => segment.selected)
          .map((segment) => segment.value)
          .join(' '),
      );
    }
    this.#sync();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  };

  #onDocumentUserInput = (event: Event): void => {
    const source = (event as CustomEvent<Segment>).detail;
    if (source && this.segments.includes(source)) this.#onSegmentInput(source);
  };

  #onDocumentClick = (event: Event): void => {
    const path = event.composedPath();
    const source = path.find(
      (node): node is Segment => node instanceof HTMLElement && node.localName === 'kpzi-segment',
    );
    if (source && path.includes(this)) this.#onSegmentInput(source);
  };

  #onKeyDown = (event: KeyboardEvent): void => {
    if (this.multiple || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key))
      return;
    const current = this.segments.find(
      (segment) =>
        segment.control === event.composedPath().find((node) => node instanceof HTMLInputElement),
    );
    const available = this.segments.filter((segment) => !segment.disabled);
    const index = current ? available.indexOf(current) : -1;
    if (index < 0 || available.length < 2) return;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const forward =
      event.key === 'ArrowDown' ||
      (event.key === 'ArrowRight' && !rtl) ||
      (event.key === 'ArrowLeft' && rtl);
    const next = available[(index + (forward ? 1 : -1) + available.length) % available.length];
    event.preventDefault();
    next.selected = true;
    this.setAttribute('value', next.value);
    this.#sync();
    next.focusControl();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-segmented-button': KpziSegmentedButton;
  }
}
