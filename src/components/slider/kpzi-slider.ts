import { FormControlController, KpziElement, bool, num, str } from '../../core';
import { sliderHostStyles, sliderStyles } from './kpzi-slider.css';

/** The public attribute/property API of `<kpzi-slider>`. */
export const sliderProps = {
  /** Visible accessible label for the slider. Required. */
  label: str(),
  /** Current value in single-value mode. */
  value: num(0),
  /** Start value in range mode. */
  valueStart: num(0),
  /** End value in range mode. */
  valueEnd: num(100),
  /** Renders two thumbs and submits a two-entry FormData value. */
  range: bool(),
  /** Minimum scale value. */
  min: num(0),
  /** Maximum scale value. */
  max: num(100),
  /** Keyboard and pointer increment. */
  step: num(1),
  /** Shows a tick mark at each step. */
  ticks: bool(),
  /** Shows a value label while a thumb is focused. */
  labeled: bool(),
  /** Human-readable value announced by assistive technology. */
  valueText: str(),
  /** Form field name. */
  name: str(),
  /** Disables the control, including through a disabled fieldset. */
  disabled: bool(),
  /** Requires a value. */
  required: bool(),
  /** Helper text linked with aria-describedby. */
  helper: str(),
  /** Error text linked with aria-describedby and custom validity. */
  error: str(),
};

const warnedMissingLabel = new Set<string>();

/**
 * `<kpzi-slider>` wraps one or two native range inputs. Native range semantics and keyboard
 * behavior are retained; the component adds a visible label, form association, range clamping and
 * shared KPZI styling.
 *
 * @slot - No rendered slot; use the `label` property for the accessible name.
 * @csspart container - The slider field wrapper.
 * @csspart label - The visible label.
 * @csspart track - The track wrapper.
 * @csspart input - The single or range native input(s).
 * @csspart value - The optional value label.
 * @csspart helper - Helper text.
 * @csspart error - Error text.
 * @fires input - Native input event from the active thumb.
 * @fires change - Re-dispatched change event from the active thumb.
 */
export class KpziSlider extends KpziElement({
  props: sliderProps,
  styles: [sliderStyles, sliderHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;

  readonly #field: HTMLLabelElement;
  readonly #label: HTMLSpanElement;
  readonly #track: HTMLDivElement;
  readonly #form: FormControlController;
  readonly #inputs: HTMLInputElement[] = [];
  readonly #values: HTMLSpanElement[] = [];
  #defaultValue: number | undefined;
  #defaultStart: number | undefined;
  #defaultEnd: number | undefined;

  constructor() {
    super();

    const field = document.createElement('label');
    field.className = 'kpzi-slider';
    field.setAttribute('part', 'container');
    const label = document.createElement('span');
    label.className = 'kpzi-slider__label';
    label.setAttribute('part', 'label');
    const track = document.createElement('div');
    track.className = 'kpzi-slider__track';
    track.setAttribute('part', 'track');
    const helper = document.createElement('div');
    helper.className = 'kpzi-slider__helper';
    helper.setAttribute('part', 'helper');
    const error = document.createElement('div');
    error.className = 'kpzi-slider__error';
    error.setAttribute('part', 'error');
    field.append(label, track, helper, error);
    this.renderRoot.append(field);
    this.#field = field;
    this.#label = label;
    this.#track = track;

    this.#form = new FormControlController(this, {
      internals: this.attachInternals(),
      control: this.#makeInput(0),
      helper,
      error,
      onControlEvent: undefined,
    });
    this.updateAll();
  }

  #makeInput(index: number): HTMLInputElement {
    const input = document.createElement('input');
    input.type = 'range';
    input.className = 'kpzi-slider__input';
    input.setAttribute('part', 'input');
    input.id = `slider-${index}`;
    input.addEventListener('input', () => this.#syncFromInput(input));
    input.addEventListener('keydown', this.#onKeyDown);
    this.#inputs.push(input);
    this.#track.append(input);
    return input;
  }

  #makeValue(): HTMLSpanElement {
    const value = document.createElement('span');
    value.className = 'kpzi-slider__value';
    value.setAttribute('part', 'value');
    value.setAttribute('aria-hidden', 'true');
    this.#values.push(value);
    this.#track.append(value);
    return value;
  }

  get form(): HTMLFormElement | null {
    return this.#form.form;
  }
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
  reportValidity(): boolean {
    return this.#form.reportValidity();
  }

  get defaultValue(): number {
    return this.#defaultValue ?? this.value;
  }
  set defaultValue(value: number) {
    this.#defaultValue = Number(value);
  }
  get defaultValueStart(): number {
    return this.#defaultStart ?? this.valueStart;
  }
  set defaultValueStart(value: number) {
    this.#defaultStart = Number(value);
  }
  get defaultValueEnd(): number {
    return this.#defaultEnd ?? this.valueEnd;
  }
  set defaultValueEnd(value: number) {
    this.#defaultEnd = Number(value);
  }

  connectedCallback(): void {
    this.#defaultValue ??= this.value;
    this.#defaultStart ??= this.valueStart;
    this.#defaultEnd ??= this.valueEnd;
    this.#form.connected();
    if (!this.label && !warnedMissingLabel.has(this.localName)) {
      warnedMissingLabel.add(this.localName);
      console.warn('<kpzi-slider> needs a `label` for an accessible name.', this);
    }
  }

  formDisabledCallback(disabled: boolean): void {
    this.#form.setFormDisabled(disabled);
    this.update();
  }

  formResetCallback(): void {
    this.value = this.defaultValue;
    this.valueStart = this.defaultValueStart;
    this.valueEnd = this.defaultValueEnd;
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state !== 'string') return;
    const values = state.split(',').map(Number);
    if (this.range && values.length > 1) {
      this.valueStart = values[0];
      this.valueEnd = values[1];
    } else if (values.length) this.value = values[0];
  }

  protected override update(): void {
    const min = Math.min(this.min, this.max);
    const max = Math.max(this.min, this.max);
    const step = this.step > 0 ? this.step : 1;
    const start = Math.min(Math.max(this.valueStart, min), max);
    const end = Math.min(Math.max(this.valueEnd, start), max);
    const current = Math.min(Math.max(this.value, min), max);
    const range = this.range;
    while (this.#inputs.length < (range ? 2 : 1)) this.#makeInput(this.#inputs.length);
    while (this.#inputs.length > (range ? 2 : 1)) this.#inputs.pop()?.remove();
    while (this.#values.length < (range ? 2 : 1)) this.#makeValue();
    while (this.#values.length > (range ? 2 : 1)) this.#values.pop()?.remove();

    this.#field.className = `kpzi-slider${range ? ' kpzi-slider--range' : ''}`;
    this.#label.textContent = this.label;
    this.#label.hidden = !this.label;
    const shown = range ? [start, end] : [current];
    this.#inputs.forEach((input, index) => {
      const value = shown[index] ?? current;
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.value = String(value);
      input.disabled = this.#form.isDisabled;
      input.required = this.required && index === 0;
      input.name = range ? '' : this.name;
      input.setAttribute(
        'aria-label',
        range ? `${this.label} ${index === 0 ? 'minimum' : 'maximum'}` : this.label,
      );
      if (this.valueText) input.setAttribute('aria-valuetext', this.valueText);
      else input.removeAttribute('aria-valuetext');
      const percent = max === min ? 0 : ((value - min) / (max - min)) * 100;
      input.style.setProperty('--kpzi-slider-value', `${percent}%`);
      if (this.ticks) input.setAttribute('list', `kpzi-slider-ticks-${this.localName}`);
      else input.removeAttribute('list');
      this.#values[index].textContent = String(value);
      this.#values[index].hidden = !this.labeled;
      this.#values[index].style.setProperty('--kpzi-slider-value', `${percent}%`);
    });
    const startPercent = max === min ? 0 : ((start - min) / (max - min)) * 100;
    const endPercent = max === min ? 100 : ((end - min) / (max - min)) * 100;
    this.#track.style.setProperty(
      '--kpzi-slider-value',
      `${max === min ? 0 : ((current - min) / (max - min)) * 100}%`,
    );
    this.#track.style.setProperty('--kpzi-slider-start', `${startPercent}%`);
    this.#track.style.setProperty('--kpzi-slider-end', `${endPercent}%`);
    if (this.ticks) {
      let list = this.renderRoot.querySelector<HTMLDataListElement>('datalist');
      if (!list) {
        list = document.createElement('datalist');
        this.renderRoot.append(list);
      }
      list.id = `kpzi-slider-ticks-${this.localName}`;
      list.replaceChildren();
      for (let tick = min; tick <= max; tick += step) {
        const option = document.createElement('option');
        option.value = String(tick);
        list.append(option);
      }
    } else this.renderRoot.querySelector('datalist')?.remove();
    this.#form.setFormValue(
      range ? this.#rangeFormValue(start, end) : this.name ? String(current) : null,
      range ? `${start},${end}` : String(current),
    );
    this.#form.sync({ helper: this.helper, error: this.error });
  }

  #rangeFormValue(start: number, end: number): FormData | null {
    if (!this.name) return null;
    const data = new FormData();
    data.append(this.name, String(start));
    data.append(this.name, String(end));
    return data;
  }

  #syncFromInput(input: HTMLInputElement): void {
    const index = this.#inputs.indexOf(input);
    if (index < 0) return;
    const value = input.valueAsNumber;
    if (this.range) {
      if (index === 0) this.valueStart = Math.min(value, this.valueEnd);
      else this.valueEnd = Math.max(value, this.valueStart);
    } else this.value = value;
    this.update();
  }

  #onKeyDown = (event: KeyboardEvent): void => {
    const input = event.currentTarget as HTMLInputElement;
    const key = event.key;
    if (!['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End'].includes(key)) return;
    const min = Math.min(this.min, this.max);
    const max = Math.max(this.min, this.max);
    const step = this.step > 0 ? this.step : 1;
    const page = Math.max(step, (max - min) / 10);
    const rtl = getComputedStyle(input).direction === 'rtl';
    let value = input.valueAsNumber;
    if (key === 'Home') value = min;
    else if (key === 'End') value = max;
    else if (key === 'PageUp') value += page;
    else if (key === 'PageDown') value -= page;
    else value += (rtl ? key === 'ArrowLeft' : key === 'ArrowRight') ? step : -step;
    value = Math.min(Math.max(value, min), max);
    if (value === input.valueAsNumber) return;
    event.preventDefault();
    input.value = String(value);
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-slider': KpziSlider;
  }
}
