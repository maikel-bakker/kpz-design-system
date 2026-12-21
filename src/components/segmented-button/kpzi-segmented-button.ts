import { KpziElement, bool, str, warnHostAriaLabel } from '../../core';
import { segmentedButtonHostStyles, segmentedButtonStyles } from './kpzi-segmented-button.css';
import {
  KPZI_SEGMENTED_BUTTON_TAG,
  KPZI_SEGMENT_TAG,
  applySegmentState,
  segmentChanged,
  segmentControl,
  segmentInputByUser,
  segmentValueOf,
} from './segment-internals';
import type { SegmentGroupLink, SegmentLink } from './segment-internals';

export const segmentedButtonProps = {
  /** Required. The group's name, rendered as the `<legend>`. */
  label: str(),
  /** Visually hides the legend; it stays the group's accessible name. */
  labelHidden: bool(),
  /** Checkbox semantics: zero, one or several segments may be selected. */
  multiple: bool(),
  /**
   * The selection: the selected segment's `value`, or in `multiple` mode the selected values
   * separated by spaces. Reflects. Without the attribute, `selected` segments set it on connection;
   * that first value is what a form reset restores.
   */
  value: str(),
  /** Form field name: one `name=value` entry, or one per selected segment in `multiple` mode. */
  name: str(),
  /** Disables every segment. A disabled ancestor `<fieldset>` disables the group too. */
  disabled: bool(),
  /** A segment must be selected for the form to be valid (`valueMissing`). */
  required: bool(),
};

type Segment = HTMLElement & Partial<SegmentLink>;

const isUpgraded = (segment: Segment): segment is HTMLElement & SegmentLink =>
  applySegmentState in segment;
const isEnabled = (segment: Element): boolean => !segment.hasAttribute('disabled');
const isShown = (segment: Element): boolean => !segment.hasAttribute('hidden');
const isAvailable = (segment: Element): boolean => isEnabled(segment) && isShown(segment);

const ARROW_STEPS: Readonly<Record<string, number>> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
};

let valueMissingMessage: string | undefined;
/** The browser's own, localised message for a required radio group with nothing selected. */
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
 * `<kpzi-segmented-button>`: a form-associated set of two to five `<kpzi-segment>` options, single
 * select (radios) or `multiple` (checkboxes), decided in #157.
 *
 * As the radio group: `value` is the one source of truth, and the group pushes the selection, the
 * Tab stop and "2 of 3" into its segments. Single-select has one Tab stop and arrow keys that move
 * and select (Left and Right flip right-to-left); multiple keeps a Tab stop per segment and Space
 * toggles each.
 *
 * @slot - The `<kpzi-segment>` options.
 * @csspart group - The inner `<fieldset class="kpzi-segmented-button">`.
 * @csspart legend - The `<legend>` with the `label` text.
 * @fires input - Bubbles and composed, from the host, once per user change of the selection.
 * @fires change - Bubbles and composed, from the host, after `input`. Not fired for changes from
 *   code.
 */
export class KpziSegmentedButton
  extends KpziElement({
    props: segmentedButtonProps,
    styles: [segmentedButtonStyles, segmentedButtonHostStyles],
  })
  implements SegmentGroupLink
{
  static formAssociated = true;

  readonly #internals: ElementInternals;
  readonly #fieldset: HTMLFieldSetElement;
  readonly #legend: HTMLLegendElement;
  #formDisabled = false;
  #defaultValue: string | undefined;
  /** Set on first connection, once the initial selection has been read from the segments. */
  #initialised = false;

  constructor() {
    super();
    const fieldset = document.createElement('fieldset');
    fieldset.className = 'kpzi-segmented-button';
    fieldset.setAttribute('part', 'group');
    const legend = document.createElement('legend');
    legend.className = 'kpzi-segmented-button__legend';
    legend.setAttribute('part', 'legend');
    legend.id = `kpzi-segmented-button-legend-${++ids}`;
    fieldset.setAttribute('aria-labelledby', legend.id);
    const segments = document.createElement('div');
    segments.className = 'kpzi-segmented-button__segments';
    segments.append(document.createElement('slot'));
    fieldset.append(legend, segments);
    this.renderRoot.append(fieldset);
    this.#internals = this.attachInternals();
    this.#fieldset = fieldset;
    this.#legend = legend;
    this.addEventListener('keydown', this.#onKeydown);
    this.updateAll();
  }

  /** The value a form reset restores: `value` when the group was first connected. */
  get defaultValue(): string {
    return this.#defaultValue ?? this.value;
  }
  set defaultValue(value: string) {
    this.#defaultValue = String(value ?? '');
  }

  /** The segments that belong to this group, in document order. */
  get segments(): HTMLElement[] {
    return [...this.querySelectorAll<HTMLElement>(KPZI_SEGMENT_TAG)].filter(
      (segment) => segment.closest(KPZI_SEGMENTED_BUTTON_TAG) === this,
    );
  }

  /** The selected values: one at most, or several in `multiple` mode. */
  get values(): string[] {
    return this.multiple ? this.value.split(/\s+/).filter(Boolean) : this.value ? [this.value] : [];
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

  /** Focuses the Tab stop: the selected segment, or the first enabled one. */
  override focus(options?: FocusOptions): void {
    this.#tabStop(this.segments)?.focus(options);
  }

  connectedCallback(): void {
    warnHostAriaLabel(this);
    if (!this.hasAttribute('value')) {
      // As native markup: read the `selected` attributes, so it works before the segments upgrade.
      const selected = this.segments.filter((segment) => segment.hasAttribute('selected'));
      const values = selected.map(segmentValueOf);
      if (values.length) this.value = this.multiple ? values.join(' ') : values[values.length - 1];
    }
    this.#defaultValue ??= this.value;
    this.#initialised = true;
    this.update();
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

  // ---- Segment protocol ----

  [segmentInputByUser](segment: HTMLElement, checked: boolean): void {
    const value = segmentValueOf(segment);
    const values = this.values;
    let next: string;
    if (this.multiple) {
      const set = new Set(values);
      if (checked) set.add(value);
      else set.delete(value);
      // Keep the segments' order, so the value doesn't depend on the order of clicks.
      next = this.segments
        .map(segmentValueOf)
        .filter((item) => set.has(item))
        .join(' ');
    } else {
      // A radio can't be unchecked by the user; a chosen value isn't cleared by choosing it again.
      next = value;
    }
    if (this.#isDisabled || !isEnabled(segment) || next === this.value) {
      this.update();
      return;
    }
    this.value = next;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  [segmentChanged](
    segment: HTMLElement,
    change: 'connected' | 'disconnected' | 'selected' | 'other',
  ): void {
    const value = segmentValueOf(segment);
    const selected = segment.hasAttribute('selected');
    const select = (on: boolean): void => {
      if (this.multiple) {
        const set = new Set(this.values);
        if (on) set.add(value);
        else set.delete(value);
        this.value = this.segments
          .map(segmentValueOf)
          .filter((item) => set.has(item))
          .join(' ');
      } else if (on) this.value = value;
      else if (this.value === value) this.value = '';
    };
    if (change === 'connected' && selected && this.#initialised) select(true);
    else if (change === 'selected') select(selected);
    this.update();
  }

  // ---- Internals ----

  get #isDisabled(): boolean {
    return this.hasAttribute('disabled') || this.#formDisabled;
  }

  #selected(segments: HTMLElement[]): HTMLElement[] {
    const values = new Set(this.values);
    const selected = segments.filter((segment) => values.has(segmentValueOf(segment)));
    return this.multiple ? selected : selected.slice(0, 1);
  }

  #tabStop(segments: HTMLElement[]): HTMLElement | undefined {
    const selected = this.#selected(segments).find(isAvailable);
    return selected ?? segments.find(isAvailable);
  }

  #onKeydown = (event: KeyboardEvent): void => {
    const step = ARROW_STEPS[event.key];
    if (this.multiple || step === undefined || event.altKey || event.ctrlKey || event.metaKey)
      return;
    const current = (event.target as Element).closest?.<HTMLElement>(KPZI_SEGMENT_TAG);
    if (!current || this.#isDisabled) return;
    const segments = this.segments;
    const index = segments.indexOf(current);
    if (index < 0) return;
    event.preventDefault();
    const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    const delta = horizontal && getComputedStyle(current).direction === 'rtl' ? -step : step;
    const n = segments.length;
    for (let offset = 1; offset < n; offset++) {
      const next = segments[(((index + delta * offset) % n) + n) % n];
      if (!isAvailable(next)) continue;
      next.focus();
      if (!next.matches(':focus-within')) continue;
      this[segmentInputByUser](next, true);
      return;
    }
  };

  /** Writes the group's state into its shadow DOM and its segments. Cheap and idempotent. */
  protected override update(): void {
    const segments = this.segments;
    const multiple = this.multiple;
    const disabled = this.#isDisabled;
    const selected = this.#selected(segments);
    const tabStop = this.#tabStop(segments);
    const shown = segments.filter(isShown);

    segments.forEach((segment: Segment) => {
      if (!this.#initialised || !isUpgraded(segment)) return;
      const single = !multiple && isShown(segment);
      segment[applySegmentState]({
        mode: multiple ? 'multiple' : 'single',
        selected: selected.includes(segment),
        groupDisabled: disabled,
        tabbable: multiple ? isAvailable(segment) : segment === tabStop,
        position: single ? shown.indexOf(segment) + 1 : 0,
        size: single ? shown.length : 0,
      });
    });

    const fieldset = this.#fieldset;
    // A fieldset is a group; radiogroup tells assistive technology one option is chosen with the
    // arrow keys. Checkboxes stay a plain group.
    if (multiple) fieldset.removeAttribute('role');
    else fieldset.setAttribute('role', 'radiogroup');
    fieldset.disabled = disabled;
    if (this.required && !multiple) fieldset.setAttribute('aria-required', 'true');
    else fieldset.removeAttribute('aria-required');
    this.#legend.textContent = this.label;
    this.#legend.classList.toggle('kpzi-segmented-button__legend--hidden', this.labelHidden);

    // Form value, as native controls: nothing from a disabled group or a disabled segment.
    const submitted = disabled ? [] : selected.filter(isEnabled);
    if (multiple) {
      const data = new FormData();
      if (this.name)
        for (const segment of submitted) data.append(this.name, segmentValueOf(segment));
      this.#internals.setFormValue(data, this.value);
    } else {
      this.#internals.setFormValue(submitted.length ? this.value : null, this.value);
    }

    const anchor = tabStop && isUpgraded(tabStop) ? tabStop[segmentControl] : undefined;
    if (this.required && !disabled && !selected.length)
      this.#internals.setValidity({ valueMissing: true }, nativeValueMissingMessage(), anchor);
    else this.#internals.setValidity({});
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-segmented-button': KpziSegmentedButton;
  }
}
