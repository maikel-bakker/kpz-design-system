import { KpziElement, bool, num, oneOf, str } from '../../core';
import { KpziModalSurfaceController } from '../../core/modal-surface';
import {
  TIME_PICKER_VARIANTS,
  timePickerHostStyles,
  timePickerStyles,
} from './kpzi-time-picker.css';

export type KpziTimePickerVariant = (typeof TIME_PICKER_VARIANTS)[number];
export type KpziTimePickerMode = 'input' | 'dial';
export type KpziTimePickerHourCycle = 'h12' | 'h23';
export const KPZI_TIME_PICKER_DEFAULT_VARIANT: KpziTimePickerVariant = 'default';

export const timePickerProps = {
  label: str('Time'),
  value: str(),
  name: str(),
  min: str(),
  max: str(),
  step: num(1),
  hourCycle: oneOf(['h12', 'h23'] as const, 'h23'),
  mode: oneOf(['input', 'dial'] as const, 'input'),
  helper: str(),
  error: str(),
  required: bool(),
  disabled: bool(),
  open: bool(),
  variant: oneOf(TIME_PICKER_VARIANTS, KPZI_TIME_PICKER_DEFAULT_VARIANT),
};

const ISO_TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));
const toMinutes = (value: string): number | null => {
  const match = ISO_TIME.exec(value);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};
const fromMinutes = (value: number): string => {
  const minutes = ((value % 1440) + 1440) % 1440;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
};
let ids = 0;

/** A timezone-free ISO `HH:mm` time-of-day picker with typed and dial entry. */
export class KpziTimePicker extends KpziElement({
  props: timePickerProps,
  styles: [timePickerStyles, timePickerHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;
  static {
    Object.defineProperty(this.prototype, 'value', {
      configurable: true,
      enumerable: true,
      get(this: KpziTimePicker): string {
        return this.#input.value;
      },
      set(this: KpziTimePicker, value: string | null | undefined) {
        this.#input.value = value ?? '';
        this.#syncForm();
      },
    });
  }

  readonly #internals: ElementInternals;
  readonly #field: HTMLDivElement;
  readonly #label: HTMLLabelElement;
  readonly #input: HTMLInputElement;
  readonly #helper: HTMLDivElement;
  readonly #error: HTMLDivElement;
  readonly #dialog: HTMLDialogElement;
  readonly #hour: HTMLInputElement;
  readonly #minute: HTMLInputElement;
  readonly #dial: HTMLDivElement;
  readonly #periods: HTMLDivElement;
  readonly #surface: KpziModalSurfaceController;
  #draft = '';
  #dialPart: 'hour' | 'minute' = 'hour';

  constructor() {
    super();
    const id = `kpzi-time-picker-${++ids}`;
    const field = document.createElement('div');
    field.className = 'kpzi-time-picker';
    field.part.add('field');
    const label = document.createElement('label');
    label.className = 'kpzi-time-picker__label';
    label.htmlFor = `${id}-input`;
    label.part.add('label');
    const control = document.createElement('div');
    control.className = 'kpzi-time-picker__control';
    const input = document.createElement('input');
    input.className = 'kpzi-time-picker__input';
    input.type = 'text';
    input.inputMode = 'numeric';
    input.id = `${id}-input`;
    input.part.add('input');
    const openButton = document.createElement('button');
    openButton.type = 'button';
    openButton.className = 'kpzi-time-picker__open';
    openButton.textContent = '◷';
    openButton.setAttribute('aria-label', 'Choose time');
    const helper = document.createElement('div');
    helper.className = 'kpzi-time-picker__helper';
    helper.id = `${id}-helper`;
    const error = document.createElement('div');
    error.className = 'kpzi-time-picker__error';
    error.id = `${id}-error`;
    control.append(input, openButton);
    field.append(label, control, helper, error);
    this.renderRoot.append(field);
    const dialog = document.createElement('dialog');
    dialog.className = 'kpzi-time-picker__dialog';
    dialog.part.add('dialog');
    const headline = document.createElement('h2');
    headline.className = 'kpzi-time-picker__headline';
    headline.textContent = 'Select time';
    const display = document.createElement('div');
    display.className = 'kpzi-time-picker__display';
    const hour = this.#segment('hour');
    const minute = this.#segment('minute');
    display.append(hour, document.createTextNode(':'), minute);
    const periods = document.createElement('div');
    periods.className = 'kpzi-time-picker__periods';
    for (const period of ['AM', 'PM']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'kpzi-time-picker__period';
      button.textContent = period;
      button.dataset.period = period;
      button.setAttribute('role', 'radio');
      periods.append(button);
    }
    const mode = document.createElement('button');
    mode.type = 'button';
    mode.className = 'kpzi-time-picker__mode';
    mode.textContent = 'Use dial';
    const dial = document.createElement('div');
    dial.className = 'kpzi-time-picker__dial';
    dial.part.add('dial');
    const face = document.createElement('div');
    face.className = 'kpzi-time-picker__dial-face';
    for (let number = 1; number <= 12; number += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'kpzi-time-picker__dial-number';
      button.textContent = String(number);
      button.dataset.number = String(number);
      face.append(button);
    }
    dial.append(face);
    const actions = document.createElement('div');
    actions.className = 'kpzi-time-picker__actions';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'kpzi-time-picker__action';
    cancel.textContent = 'Cancel';
    const ok = document.createElement('button');
    ok.type = 'button';
    ok.className = 'kpzi-time-picker__action';
    ok.textContent = 'OK';
    actions.append(cancel, ok);
    dialog.append(headline, display, periods, mode, dial, actions);
    this.renderRoot.append(dialog);
    this.#internals = this.attachInternals();
    this.#field = field;
    this.#label = label;
    this.#input = input;
    this.#helper = helper;
    this.#error = error;
    this.#dialog = dialog;
    this.#hour = hour;
    this.#minute = minute;
    this.#dial = dial;
    this.#periods = periods;
    this.#surface = new KpziModalSurfaceController(dialog, {
      escapeRoot: this,
      lightDismiss: () => true,
      focusInitial: () => this.#hour.focus(),
      onCancel: () => {
        this.open = false;
      },
      onClose: () => {
        this.open = false;
      },
    });
    input.addEventListener('input', this.#onInput);
    input.addEventListener('change', this.#onChange);
    input.addEventListener('keydown', this.#onFieldKeydown);
    openButton.addEventListener('click', this.#onOpen);
    dialog.addEventListener('keydown', this.#onDialogKeydown);
    cancel.addEventListener('click', this.#onCancel);
    ok.addEventListener('click', this.#onCommit);
    mode.addEventListener('click', () => {
      this.mode = this.mode === 'input' ? 'dial' : 'input';
      this.update();
    });
    periods.addEventListener('click', this.#onPeriod);
    face.addEventListener('click', this.#onDialClick);
    this.updateAll();
  }

  #segment(part: 'hour' | 'minute'): HTMLInputElement {
    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'numeric';
    input.className = 'kpzi-time-picker__segment';
    input.dataset.part = part;
    input.setAttribute('role', 'spinbutton');
    input.setAttribute('aria-label', part);
    return input;
  }
  connectedCallback(): void {
    this.update();
  }
  disconnectedCallback(): void {
    this.#surface.dispose();
  }
  formDisabledCallback(disabled: boolean): void {
    this.#input.disabled = disabled;
    this.update();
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

  protected override update(): void {
    this.#field.className = `kpzi-time-picker kpzi-time-picker--${this.variant}`;
    this.#label.textContent = this.label;
    this.#input.disabled = this.disabled;
    this.#input.required = this.required;
    this.#input.setAttribute('aria-invalid', this.error ? 'true' : 'false');
    this.#input.name = this.name;
    this.#input.min = this.min;
    this.#input.max = this.max;
    this.#input.step = String(this.step || 1);
    this.#input.value = this.value;
    this.#helper.textContent = this.helper;
    this.#helper.hidden = !this.helper || Boolean(this.error);
    this.#error.textContent = this.error;
    this.#error.hidden = !this.error;
    const described = [this.#helper, this.#error]
      .filter((element) => !element.hidden)
      .map((element) => element.id)
      .join(' ');
    if (described) this.#input.setAttribute('aria-describedby', described);
    else this.#input.removeAttribute('aria-describedby');
    this.#dialog.hidden = !this.open;
    this.#dial.hidden = this.mode !== 'dial';
    (this.renderRoot.querySelector('.kpzi-time-picker__mode') as HTMLButtonElement).textContent =
      this.mode === 'dial' ? 'Use input' : 'Use dial';
    this.#syncForm();
    this.#syncDialog();
  }
  #syncForm(): void {
    const value = this.value;
    const valid = !value || (toMinutes(value) !== null && this.#inBounds(value));
    this.#internals.setFormValue(value);
    this.#internals.setValidity(
      valid ? {} : { customError: true },
      valid ? '' : 'Enter a valid time within the allowed range.',
    );
  }
  #inBounds(value: string): boolean {
    const current = toMinutes(value);
    if (current === null) return false;
    const min = toMinutes(this.min);
    const max = toMinutes(this.max);
    return (min === null || current >= min) && (max === null || current <= max);
  }
  #syncDialog(): void {
    const value = toMinutes(this.#draft || this.value) ?? 540;
    const hour24 = Math.floor(value / 60);
    const minute = value % 60;
    this.#hour.value = this.#uses12Hour()
      ? String(hour24 % 12 || 12)
      : String(hour24).padStart(2, '0');
    this.#minute.value = String(minute).padStart(2, '0');
    this.#periods
      .querySelectorAll<HTMLButtonElement>('[data-period]')
      .forEach((button) =>
        button.setAttribute(
          'aria-checked',
          button.dataset.period === (hour24 >= 12 ? 'PM' : 'AM') ? 'true' : 'false',
        ),
      );
    this.#dial
      .querySelectorAll<HTMLButtonElement>('[data-number]')
      .forEach((button) =>
        button.setAttribute(
          'aria-selected',
          button.dataset.number === String(hour24 % 12 || 12) ? 'true' : 'false',
        ),
      );
  }
  #uses12Hour(): boolean {
    if (this.hourCycle === 'h12') return true;
    if (this.hasAttribute('hour-cycle')) return false;
    try {
      const locale =
        this.lang || this.closest('[lang]')?.getAttribute('lang') || navigator.language;
      return (
        new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hourCycle === 'h12'
      );
    } catch {
      return false;
    }
  }
  #draftMinutes(): number {
    const current = toMinutes(this.#draft || this.value) ?? 540;
    let hour = Number(this.#hour.value) || 0;
    const minute = clamp(Number(this.#minute.value) || 0, 0, 59);
    if (this.#uses12Hour()) {
      const pm =
        this.#periods.querySelector('[aria-checked="true"]')?.getAttribute('data-period') === 'PM';
      hour = (hour % 12) + (pm ? 12 : 0);
    }
    const min = toMinutes(this.min) ?? 0;
    const max = toMinutes(this.max) ?? 1439;
    return clamp(hour * 60 + minute, min, max) || current;
  }
  #onOpen = (): void => {
    if (this.disabled) return;
    this.#draft = this.value || '09:00';
    this.open = true;
    this.update();
    this.#surface.showModal();
    this.dispatchEvent(new Event('toggle', { bubbles: true, composed: true }));
  };
  #onCancel = (): void => {
    this.#surface.close();
    this.open = false;
    this.update();
    this.#input.focus();
  };
  #onCommit = (): void => {
    this.#draft = fromMinutes(this.#draftMinutes());
    this.value = this.#draft;
    this.#surface.close();
    this.open = false;
    this.update();
    this.#input.focus();
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  };
  #onInput = (): void => {
    this.value = this.#input.value;
    this.#syncForm();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  };
  #onChange = (): void => {
    this.value = this.#input.value;
    this.#syncForm();
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  };
  #onPeriod = (event: Event): void => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-period]');
    if (!button) return;
    this.#periods
      .querySelectorAll('[data-period]')
      .forEach((item) => item.setAttribute('aria-checked', item === button ? 'true' : 'false'));
  };
  #onDialClick = (event: Event): void => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-number]');
    if (!button) return;
    const number = Number(button.dataset.number);
    if (this.#dialPart === 'hour') {
      this.#hour.value = String(number);
      this.#dialPart = 'minute';
    } else this.#minute.value = String((number % 12) * 5).padStart(2, '0');
    this.#draft = fromMinutes(this.#draftMinutes());
    this.#syncDialog();
  };
  #onFieldKeydown = (event: KeyboardEvent): void => {
    if (event.altKey && event.key === 'ArrowDown') {
      event.preventDefault();
      this.#onOpen();
    }
  };
  #onDialogKeydown = (event: KeyboardEvent): void => {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key))
      return;
    const delta = event.key === 'ArrowUp' || event.key === 'ArrowRight' ? 1 : -1;
    if (event.key === 'Home') this.#hour.value = this.#uses12Hour() ? '1' : '00';
    else if (event.key === 'End') this.#hour.value = this.#uses12Hour() ? '12' : '23';
    else if (this.#dialPart === 'hour') {
      const max = this.#uses12Hour() ? 12 : 23;
      const min = this.#uses12Hour() ? 1 : 0;
      this.#hour.value = String(((Number(this.#hour.value) + delta - min + max) % max) + min);
    } else
      this.#minute.value = String(
        (Number(this.#minute.value) + delta * (this.step || 1) + 60) % 60,
      ).padStart(2, '0');
    event.preventDefault();
    this.#draft = fromMinutes(this.#draftMinutes());
    this.#syncDialog();
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-time-picker': KpziTimePicker;
  }
}
