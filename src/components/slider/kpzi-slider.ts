import { FormControlController, KpziElement, bool, num, setFormAttribute, str } from '../../core';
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
  /** `aria-valuetext` of a single slider, when the number alone isn't meaningful ("40 percent"). */
  valueText: str(),
  /** Range mode: `aria-valuetext` of the start thumb ("€20"). */
  valueTextStart: str(),
  /** Range mode: `aria-valuetext` of the end thumb ("€80"). */
  valueTextEnd: str(),
  /** Range mode: the start thumb's name. Default "Minimum <label>". */
  labelStart: str(),
  /** Range mode: the end thumb's name. Default "Maximum <label>". */
  labelEnd: str(),
  /** Form field name. */
  name: str(),
  /** Range form entry name for the start value. Defaults to `<name>-start`. */
  startName: str(),
  /** Range form entry name for the end value. Defaults to `<name>-end`. */
  endName: str(),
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
  readonly #ticks: HTMLSpanElement;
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
    const ticks = document.createElement('span');
    ticks.className = 'kpzi-slider__ticks';
    ticks.setAttribute('aria-hidden', 'true');
    track.append(ticks);
    track.addEventListener('pointerdown', this.#onTrackPointerDown);
    this.#ticks = ticks;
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
      onExternalLabel: () => this.update(),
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
    // The form controller re-dispatches `change` (which doesn't cross the shadow boundary) from the
    // first input; the end thumb's is re-dispatched here.
    if (index > 0)
      input.addEventListener('change', () =>
        this.dispatchEvent(new Event('change', { bubbles: true })),
      );
    this.#inputs.push(input);
    this.#track.append(input);
    return input;
  }

  #makeValue(): HTMLSpanElement {
    const value = document.createElement('span');
    value.className = 'kpzi-slider__value';
    value.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.className = 'kpzi-slider__value-text';
    text.setAttribute('part', 'value');
    value.append(text);
    this.#values.push(value);
    return value;
  }

  get form(): HTMLFormElement | null {
    return this.#form.form;
  }
  set form(id: string | null | undefined) {
    setFormAttribute(this, id);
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
    if (!this.label && !this.#form.externalLabel && !warnedMissingLabel.has(this.localName)) {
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
    // Each value label follows its input: the CSS shows it while that input is focused or pressed.
    this.#inputs.forEach((input, index) => {
      const value = this.#values[index];
      if (this.labeled) input.after(value);
      else value.remove();
    });

    this.#field.className = `kpzi-slider${range ? ' kpzi-slider--range' : ''}`;
    this.#label.textContent = this.label;
    this.#label.hidden = !this.label;
    const shown = range ? [start, end] : [current];
    const name = [this.#form.externalLabel, this.label].filter(Boolean).join(' ');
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
        range
          ? index === 0
            ? this.labelStart || `Minimum ${name}`
            : this.labelEnd || `Maximum ${name}`
          : name,
      );
      const valueText = range
        ? index === 0
          ? this.valueTextStart
          : this.valueTextEnd
        : this.valueText;
      if (valueText) input.setAttribute('aria-valuetext', valueText);
      else input.removeAttribute('aria-valuetext');
      const percent = max === min ? 0 : ((value - min) / (max - min)) * 100;
      input.style.setProperty('--kpzi-slider-value', `${percent}%`);
      const label = this.#values[index];
      label.firstElementChild!.textContent = String(value);
      label.style.setProperty('--kpzi-slider-value', `${percent}%`);
    });
    const startPercent = max === min ? 0 : ((start - min) / (max - min)) * 100;
    const endPercent = max === min ? 100 : ((end - min) / (max - min)) * 100;
    const currentPercent = max === min ? 0 : ((current - min) / (max - min)) * 100;
    this.#track.style.setProperty('--kpzi-slider-value', `${currentPercent}%`);
    this.#track.style.setProperty('--kpzi-slider-start', `${startPercent}%`);
    this.#track.style.setProperty('--kpzi-slider-end', `${endPercent}%`);
    this.#renderTicks(
      min,
      max,
      step,
      range ? startPercent : 0,
      range ? endPercent : currentPercent,
    );
    this.#form.setFormValue(
      range ? this.#rangeFormValue(start, end) : this.name ? String(current) : null,
      range ? `${start},${end}` : String(current),
    );
    this.#form.sync({ helper: this.helper, error: this.error });
  }

  /** Tick marks at each step (at most 101 of them), marked active inside the active track. */
  #renderTicks(min: number, max: number, step: number, from: number, to: number): void {
    const count = Math.floor((max - min) / step);
    if (!this.ticks || count < 1 || count > 100) {
      this.#ticks.replaceChildren();
      return;
    }
    const ticks: HTMLSpanElement[] = [];
    for (let index = 0; index <= count; index++) {
      const percent = ((index * step) / (max - min)) * 100;
      const tick = document.createElement('span');
      tick.className = 'kpzi-slider__tick';
      tick.classList.toggle('kpzi-slider__tick--active', percent >= from && percent <= to);
      tick.style.setProperty('--kpzi-slider-tick', `${percent}%`);
      ticks.push(tick);
    }
    this.#ticks.replaceChildren(...ticks);
  }

  /**
   * Range mode: the inputs take the pointer only on their thumbs, so a press on the track lands
   * here. Move the nearest thumb to that point (WCAG 2.5.7: dragging is never the only way).
   */
  #onTrackPointerDown = (event: PointerEvent): void => {
    if (!this.range || this.#form.isDisabled || event.target !== this.#track) return;
    const min = Math.min(this.min, this.max);
    const max = Math.max(this.min, this.max);
    const step = this.step > 0 ? this.step : 1;
    const rect = this.#track.getBoundingClientRect();
    const rtl = getComputedStyle(this.#track).direction === 'rtl';
    const fraction = Math.min(
      Math.max((rtl ? rect.right - event.clientX : event.clientX - rect.left) / rect.width, 0),
      1,
    );
    const value = Math.min(max, min + Math.round((fraction * (max - min)) / step) * step);
    const [start, end] = [this.valueStart, this.valueEnd];
    const index =
      Math.abs(value - start) < Math.abs(value - end) || (value < start && start === end) ? 0 : 1;
    const input = this.#inputs[index];
    event.preventDefault();
    input.focus();
    if (input.valueAsNumber === value) return;
    input.value = String(value);
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };

  #rangeFormValue(start: number, end: number): FormData | null {
    const startName = this.startName || (this.name ? `${this.name}-start` : '');
    const endName = this.endName || (this.name ? `${this.name}-end` : '');
    if (!startName || !endName) return null;
    const data = new FormData();
    data.append(startName, String(start));
    data.append(endName, String(end));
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
    // Normalised across engines: Up/Down step in every direction (not all engines handle them on a
    // horizontal range), Left/Right follow the writing direction.
    if (
      ![
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        'PageUp',
        'PageDown',
        'Home',
        'End',
      ].includes(key)
    )
      return;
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
    else if (key === 'ArrowUp') value += step;
    else if (key === 'ArrowDown') value -= step;
    else value += (rtl ? key === 'ArrowLeft' : key === 'ArrowRight') ? step : -step;
    value = Math.min(Math.max(value, min), max);
    if (value === input.valueAsNumber) return;
    event.preventDefault();
    input.value = String(value);
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    // Not composed, like a native `change`: it is re-dispatched once from the host.
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-slider': KpziSlider;
  }
}
