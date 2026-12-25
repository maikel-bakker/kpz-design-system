import {
  FormControlController,
  KpziElement,
  RovingFocusController,
  bool,
  num,
  oneOf,
  setFormAttribute,
  str,
} from '../../core';
import '../button';
import '../dialog';
import '../icon';
import '../icon-button';
import '../../icons/schedule';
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
  step: num(60),
  hourCycle: oneOf(['h12', 'h23'] as const, 'h23'),
  mode: oneOf(['input', 'dial'] as const, 'input'),
  helper: str(),
  error: str(),
  chooseLabel: str('Choose time'),
  selectLabel: str('Select time'),
  cancelLabel: str('Cancel'),
  confirmLabel: str('OK'),
  hourLabel: str('Hour'),
  minuteLabel: str('Minute'),
  secondLabel: str('Second'),
  periodsLabel: str('AM or PM'),
  useDialLabel: str('Use dial'),
  useInputLabel: str('Use input'),
  dialLabel: str('Time dial'),
  formatLabel: str('Format'),
  invalidLabel: str('Enter a valid time.'),
  required: bool(),
  disabled: bool(),
  open: bool(),
  variant: oneOf(TIME_PICKER_VARIANTS, KPZI_TIME_PICKER_DEFAULT_VARIANT),
};

const ISO_TIME = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;
const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));
const toSeconds = (value: string): number | null => {
  const match = ISO_TIME.exec(value);
  return match ? Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3] ?? 0) : null;
};
const fromSeconds = (value: number, showSeconds = false): string => {
  const seconds = ((value % 86400) + 86400) % 86400;
  const hour = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const minute = String(Math.floor(seconds / 60) % 60).padStart(2, '0');
  const second = String(seconds % 60).padStart(2, '0');
  return showSeconds || seconds % 60 ? `${hour}:${minute}:${second}` : `${hour}:${minute}`;
};
/** A timezone-free ISO time-of-day picker with typed and dial entry. */
export class KpziTimePicker extends KpziElement({
  props: timePickerProps,
  styles: [...timePickerStyles, timePickerHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;
  readonly #internals = this.attachInternals();
  readonly #form: FormControlController;
  readonly #field = document.createElement('div');
  readonly #label = document.createElement('label');
  readonly #input = document.createElement('input');
  readonly #helper = document.createElement('div');
  readonly #error = document.createElement('div');
  readonly #toggle = document.createElement('button');
  readonly #dialog = document.createElement('kpzi-dialog');
  readonly #display = document.createElement('div');
  readonly #hour = this.#segment('hour');
  readonly #minute = this.#segment('minute');
  readonly #second = this.#segment('second');
  readonly #secondSeparator = document.createElement('span');
  readonly #periods = document.createElement('div');
  readonly #periodRoving = new RovingFocusController({
    items: () => [...this.#periods.querySelectorAll<HTMLButtonElement>('[data-period]')],
    orientation: 'both',
    onMove: (button) => {
      button.focus();
      button.click();
    },
  });
  readonly #modeToggle = document.createElement('button');
  readonly #dial = document.createElement('div');
  readonly #outer = document.createElement('div');
  readonly #inner = document.createElement('div');
  readonly #cancel = document.createElement('button');
  readonly #confirm = document.createElement('button');
  #draft = '';
  #activeMode: KpziTimePickerMode = 'input';
  #dialPart: 'hour' | 'minute' | 'second' = 'hour';
  #formDisabled = false;
  #defaultValue = '';
  #wasOpen = false;
  #digitLocale = '';
  #digits: string[] = [];

  constructor() {
    super();
    this.#field.className = 'kpzi-text-field kpzi-time-picker';
    this.#label.className = 'kpzi-text-field__label';
    this.#label.htmlFor = 'input';
    this.#input.id = 'input';
    this.#input.className = 'kpzi-text-field__input kpzi-time-picker__input';
    this.#input.type = 'text';
    this.#input.inputMode = 'numeric';
    this.#input.autocomplete = 'off';
    this.#toggle.type = 'button';
    this.#toggle.className = 'kpzi-icon-button kpzi-time-picker__toggle';
    this.#toggle.setAttribute('aria-haspopup', 'dialog');
    this.#toggle.setAttribute('aria-expanded', 'false');
    this.#toggle.append(this.#icon('schedule'));
    this.#helper.className = 'kpzi-text-field__helper';
    this.#error.className = 'kpzi-text-field__error';
    const control = document.createElement('div');
    control.className = 'kpzi-text-field__control';
    control.append(this.#input, this.#toggle);
    this.#field.append(this.#label, control, this.#helper, this.#error);

    this.#display.className = 'kpzi-time-picker__display';
    this.#secondSeparator.textContent = ':';
    this.#display.append(
      this.#hour,
      document.createTextNode(':'),
      this.#minute,
      this.#secondSeparator,
      this.#second,
    );
    this.#periods.className = 'kpzi-time-picker__periods';
    this.#periods.setAttribute('role', 'radiogroup');
    this.#periods.setAttribute('aria-label', this.periodsLabel);
    for (const period of ['AM', 'PM']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'kpzi-time-picker__period';
      button.dataset.period = period;
      button.setAttribute('role', 'radio');
      button.tabIndex = period === 'AM' ? 0 : -1;
      this.#periods.append(button);
    }
    this.#modeToggle.type = 'button';
    this.#modeToggle.className = 'kpzi-button kpzi-button--tertiary kpzi-time-picker__mode';
    this.#modeToggle.addEventListener('click', () => {
      this.#activeMode = this.#activeMode === 'input' ? 'dial' : 'input';
      this.#dialPart = 'hour';
      this.update();
    });
    this.#dial.className = 'kpzi-time-picker__dial';
    this.#dial.setAttribute('role', 'group');
    this.#outer.className = 'kpzi-time-picker__dial-ring kpzi-time-picker__dial-ring--outer';
    this.#inner.className = 'kpzi-time-picker__dial-ring kpzi-time-picker__dial-ring--inner';
    this.#dial.append(this.#outer, this.#inner);
    this.#cancel.type = 'button';
    this.#cancel.slot = 'actions';
    this.#cancel.className = 'kpzi-button kpzi-button--tertiary';
    this.#confirm.type = 'button';
    this.#confirm.slot = 'actions';
    this.#confirm.className = 'kpzi-button kpzi-button--tertiary';
    this.#dialog.append(
      this.#display,
      this.#periods,
      this.#modeToggle,
      this.#dial,
      this.#cancel,
      this.#confirm,
    );
    this.renderRoot.append(this.#field, this.#dialog);
    this.#form = new FormControlController(this, {
      internals: this.#internals,
      control: this.#input,
      helper: this.#helper,
      error: this.#error,
      label: this.#label,
      onExternalLabel: () => this.update(),
      onControlEvent: this.#onControlEvent,
    });
    this.#form.submitOnEnter(this.#input, () => this.open);
    this.#input.addEventListener('keydown', this.#onInputKeydown);
    this.#toggle.addEventListener('click', this.#onOpen);
    this.#dialog.addEventListener('close', this.#onDialogClose);
    this.#cancel.addEventListener('click', () => this.#closeDialog());
    this.#confirm.addEventListener('click', () => this.#onCommit());
    this.#periods.addEventListener('click', this.#onPeriod);
    this.#periods.addEventListener('keydown', this.#onPeriodKeydown);
    this.#dial.addEventListener('click', this.#onDialClick);
    this.#dialog.addEventListener('keydown', this.#onDialogKeydown);
    this.#hour.addEventListener('input', this.#onSegmentInput);
    this.#minute.addEventListener('input', this.#onSegmentInput);
    this.#second.addEventListener('input', this.#onSegmentInput);
    for (const [part, segment] of [
      ['hour', this.#hour],
      ['minute', this.#minute],
      ['second', this.#second],
    ] as const) {
      segment.addEventListener('focus', () => {
        this.#dialPart = part;
        this.#renderDial(Math.floor((toSeconds(this.#draft || this.value) ?? 0) / 3600));
      });
    }
    this.updateAll();
  }

  connectedCallback(): void {
    this.#defaultValue ||= this.value;
    this.#form.connected();
    if (this.open) this.#activeMode = this.mode;
    this.update();
  }
  formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.#form.setFormDisabled(disabled);
    this.update();
  }
  formResetCallback(): void {
    this.value = this.#defaultValue;
    this.#draft = '';
    this.update();
  }
  get form(): HTMLFormElement | null {
    return this.#form.form;
  }
  set form(id: string | null | undefined) {
    setFormAttribute(this, id);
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

  protected override update(): void {
    const disabled = this.disabled || this.#formDisabled;
    if (this.open !== this.#wasOpen) {
      this.#draft = this.open ? this.value : '';
      this.#wasOpen = this.open;
    }
    if (!this.open) this.#activeMode = this.mode;
    this.#field.className = `kpzi-text-field kpzi-time-picker kpzi-time-picker--${this.variant}`;
    // The default label gives way to a label the page supplies.
    this.#label.textContent =
      this.getAttribute('label') || (this.#form.externalLabel ? '' : this.label);
    this.#input.name = this.name;
    this.#input.disabled = disabled;
    this.#input.required = this.required;
    this.#toggle.disabled = disabled;
    this.#toggle.setAttribute('aria-label', this.chooseLabel);
    this.#toggle.setAttribute('aria-expanded', String(this.open));
    this.#input.value = this.#draft || this.#formatValue(this.value);
    this.#form.setFormValue(this.value || null);
    this.#form.sync({ helper: this.helper || this.#formatHint(), error: this.error });
    if (this.#draft && !this.open && !this.error && !disabled)
      this.#internals.setValidity({ badInput: true }, this.invalidLabel, this.#input);
    else if (!this.error && !disabled && this.value) {
      const value = toSeconds(this.value);
      const min = toSeconds(this.min);
      const max = toSeconds(this.max);
      const flags: ValidityStateFlags = {};
      if (value === null) flags.badInput = true;
      else {
        if (min !== null && value < min) flags.rangeUnderflow = true;
        if (max !== null && value > max) flags.rangeOverflow = true;
        if ((value - this.#stepBase()) % this.#stepSeconds() !== 0) flags.stepMismatch = true;
      }
      if (Object.keys(flags).length)
        this.#internals.setValidity(flags, this.invalidLabel, this.#input);
    }
    this.#dialog.headline = this.selectLabel;
    this.#cancel.textContent = this.cancelLabel;
    this.#confirm.textContent = this.confirmLabel;
    this.#periods.setAttribute('aria-label', this.periodsLabel);
    this.#modeToggle.textContent =
      this.#activeMode === 'dial' ? this.useInputLabel : this.useDialLabel;
    this.#dialog.open = this.open;
    this.#renderDialog();
  }

  #renderDialog(): void {
    const current = toSeconds(this.#draft || this.value) ?? 32400;
    const hour24 = Math.floor(current / 3600);
    const minute = Math.floor(current / 60) % 60;
    const second = current % 60;
    const h12 = this.#uses12Hour();
    this.#hour.setAttribute('aria-label', this.hourLabel);
    this.#minute.setAttribute('aria-label', this.minuteLabel);
    this.#hour.value = this.#formatNumber(h12 ? hour24 % 12 || 12 : hour24, h12 ? 1 : 2);
    this.#minute.value = this.#formatNumber(minute, 2);
    this.#second.value = this.#formatNumber(second, 2);
    this.#second.hidden = this.#secondSeparator.hidden = !this.#showsSeconds();
    this.#second.setAttribute('aria-label', this.secondLabel);
    this.#setSpinAttributes(
      this.#hour,
      h12 ? hour24 % 12 || 12 : hour24,
      h12 ? 1 : 0,
      h12 ? 12 : 23,
      h12 ? this.#formatValue(fromSeconds(hour24 * 3600)) : this.#formatUnit(hour24, 'hour'),
    );
    this.#setSpinAttributes(this.#minute, minute, 0, 59, this.#formatUnit(minute, 'minute'));
    this.#setSpinAttributes(this.#second, second, 0, 59, this.#formatUnit(second, 'second'));
    this.#periods.hidden = !h12;
    this.#dial.hidden = this.#activeMode !== 'dial';
    this.#periods.querySelectorAll<HTMLButtonElement>('[data-period]').forEach((button) => {
      const period = button.dataset.period === 'AM' ? this.#periodLabel(0) : this.#periodLabel(12);
      button.textContent = period;
      button.setAttribute(
        'aria-checked',
        period === this.#currentPeriod(hour24) ? 'true' : 'false',
      );
      button.tabIndex = period === this.#currentPeriod(hour24) ? 0 : -1;
    });
    this.#renderDial(hour24);
  }

  #renderDial(hour24: number): void {
    const locale = this.#locale();
    const h12 = this.#uses12Hour();
    const outer = Array.from({ length: 12 }, (_, index) => (index + 1) % 12 || 12);
    const inner = Array.from({ length: 12 }, (_, index) => (index + 13) % 24);
    this.#outer.replaceChildren(...outer.map((hour) => this.#dialButton(hour, locale, h12, false)));
    this.#inner.replaceChildren(...inner.map((hour) => this.#dialButton(hour, locale, h12, true)));
    this.#inner.hidden = h12 || this.#dialPart !== 'hour';
    const dialAngle =
      this.#dialPart === 'hour'
        ? (hour24 % 12) * 30
        : Number(
            this.#toAsciiDigits((this.#dialPart === 'second' ? this.#second : this.#minute).value),
          ) * 6;
    this.#dial.style.setProperty('--kpzi-time-picker-hand-angle', `${dialAngle}deg`);
    this.#dial.setAttribute(
      'aria-label',
      `${this.dialLabel}, ${this.#dialPart === 'hour' ? this.hourLabel : this.#dialPart === 'minute' ? this.minuteLabel : this.secondLabel}`,
    );
  }

  #dialButton(hour: number, locale: string, h12: boolean, inner: boolean): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'kpzi-time-picker__dial-number';
    button.dataset.hour = String(hour);
    const minuteMode = this.#dialPart !== 'hour';
    const minute = (hour % 12) * 5;
    const displayValue = minuteMode ? minute : hour;
    button.textContent = new Intl.NumberFormat(locale, {
      useGrouping: false,
      minimumIntegerDigits: minuteMode || (!h12 && hour === 0) ? 2 : 1,
    }).format(displayValue);
    button.setAttribute(
      'aria-label',
      `${button.textContent}, ${minuteMode ? this.#formatUnit(minute, this.#dialPart === 'second' ? 'second' : 'minute') : this.#formatUnit(hour, 'hour')}`,
    );
    button.style.setProperty(
      '--kpzi-time-picker-dial-angle',
      `${(inner ? hour - 12 : hour % 12) * 30}deg`,
    );
    const selected = minuteMode
      ? !inner &&
        minute ===
          Number(
            this.#toAsciiDigits((this.#dialPart === 'second' ? this.#second : this.#minute).value),
          )
      : hour === Number(this.#toAsciiDigits(this.#hour.value));
    button.setAttribute('aria-pressed', String(selected));
    return button;
  }

  #setSpinAttributes(
    input: HTMLInputElement,
    value: number,
    min: number,
    max: number,
    valueText: string,
  ): void {
    input.setAttribute('aria-valuenow', String(value));
    input.setAttribute('aria-valuemin', String(min));
    input.setAttribute('aria-valuemax', String(max));
    input.setAttribute('aria-valuetext', valueText);
  }
  #formatUnit(value: number, unit: 'hour' | 'minute' | 'second'): string {
    try {
      return new Intl.NumberFormat(this.#locale(), {
        style: 'unit',
        unit,
        unitDisplay: 'long',
      }).format(value);
    } catch {
      return `${value} ${unit}${value === 1 ? '' : 's'}`;
    }
  }
  #formatNumber(value: number, minimumIntegerDigits = 1): string {
    return new Intl.NumberFormat(this.#locale(), {
      useGrouping: false,
      minimumIntegerDigits,
    }).format(value);
  }
  #onControlEvent = (event: Event): void => {
    if (event.type !== 'input') return;
    if (!this.#input.value) {
      this.#draft = '';
      this.value = '';
      this.update();
      return;
    }
    const parsed = this.#parseValue(this.#input.value);
    this.#draft = parsed === null ? this.#input.value : '';
    if (parsed !== null) this.value = fromSeconds(parsed, this.#showsSeconds());
    this.update();
  };
  #onInputKeydown = (event: KeyboardEvent): void => {
    if (event.altKey && event.key === 'ArrowDown') {
      event.preventDefault();
      this.#onOpen();
    }
  };
  #onOpen = (): void => {
    if (this.disabled || this.#formDisabled) return;
    this.#activeMode = this.mode;
    this.#draft = this.value;
    this.open = true;
    this.#dialPart = 'hour';
    this.update();
    queueMicrotask(() => this.#hour.focus());
    this.dispatchEvent(new Event('toggle', { bubbles: true, composed: true }));
  };
  #onDialogClose = (): void => {
    if (!this.open) return;
    this.open = false;
    this.update();
    this.#input.focus();
    this.dispatchEvent(new Event('toggle', { bubbles: true, composed: true }));
  };
  #closeDialog(): void {
    this.#dialog.close();
    this.#onDialogClose();
  }
  #onCommit(): void {
    this.value = fromSeconds(this.#draftSeconds(), this.#showsSeconds());
    this.#draft = '';
    this.#closeDialog();
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }
  #onPeriod = (event: Event): void => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-period]');
    if (!button) return;
    this.#periods.querySelectorAll<HTMLButtonElement>('[data-period]').forEach((item) => {
      item.setAttribute('aria-checked', String(item === button));
      item.tabIndex = item === button ? 0 : -1;
    });
    this.#draft = this.#draftIso();
    this.#renderDialog();
  };
  #onPeriodKeydown = (event: KeyboardEvent): void => {
    const buttons = [...this.#periods.querySelectorAll<HTMLButtonElement>('[data-period]')];
    const current = buttons.find((button) => button.getAttribute('aria-checked') === 'true');
    if (current && this.#periodRoving.handle(event, current)) event.stopPropagation();
  };
  #onDialClick = (event: Event): void => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-hour]');
    if (!button) return;
    if (this.#dialPart === 'hour') {
      this.#hour.value = this.#formatNumber(
        Number(button.dataset.hour ?? '0'),
        this.#uses12Hour() ? 1 : 2,
      );
      this.#dialPart = 'minute';
    } else if (this.#dialPart === 'minute') {
      this.#minute.value = this.#formatNumber((Number(button.dataset.hour) * 5) % 60, 2);
    } else {
      this.#second.value = this.#formatNumber((Number(button.dataset.hour) * 5) % 60, 2);
    }
    this.#draft = this.#draftIso();
    this.#renderDialog();
    if (this.#activeMode === 'dial') {
      const minutePosition =
        Math.round(
          Number(
            this.#toAsciiDigits((this.#dialPart === 'second' ? this.#second : this.#minute).value),
          ) / 5,
        ) % 12 || 12;
      this.#dial.querySelector<HTMLButtonElement>(`[data-hour="${minutePosition}"]`)?.focus();
    }
  };
  #onSegmentInput = (event: Event): void => {
    const input = event.currentTarget as HTMLInputElement;
    if (!input.value) return;
    const parsed = Number(this.#toAsciiDigits(input.value));
    const isHour = input.dataset.part === 'hour';
    const min = isHour && this.#uses12Hour() ? 1 : 0;
    const max = isHour ? (this.#uses12Hour() ? 12 : 23) : 59;
    if (!Number.isInteger(parsed) || parsed < min || parsed > max) return;
    this.#draft = this.#draftIso();
    if (isHour)
      this.#setSpinAttributes(
        input,
        parsed,
        min,
        max,
        this.#uses12Hour()
          ? this.#formatValue(fromSeconds(Math.floor(this.#draftSeconds() / 3600) * 3600))
          : this.#formatUnit(parsed, 'hour'),
      );
    else
      this.#setSpinAttributes(
        input,
        parsed,
        min,
        max,
        this.#formatUnit(parsed, input === this.#second ? 'second' : 'minute'),
      );
    this.#renderDial(Math.floor(this.#draftSeconds() / 3600));
  };
  #onDialogKeydown = (event: KeyboardEvent): void => {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key))
      return;
    const target = event.target as HTMLElement;
    if (target.closest('[data-period]')) return;
    const dialButton = target.closest<HTMLButtonElement>('[data-hour]');
    const segment = target.closest<HTMLInputElement>('[data-part]');
    if (!dialButton && !segment) return;
    if (segment && ['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const isHour = segment ? segment.dataset.part === 'hour' : this.#dialPart === 'hour';
    const delta = event.key === 'ArrowUp' || event.key === 'ArrowRight' ? 1 : -1;
    if (isHour) {
      const max = this.#uses12Hour() ? 12 : 24;
      const min = this.#uses12Hour() ? 1 : 0;
      const value =
        event.key === 'Home'
          ? min
          : event.key === 'End'
            ? max - 1 + min
            : ((Number(this.#toAsciiDigits(this.#hour.value)) - min + delta + max) % max) + min;
      this.#hour.value = this.#formatNumber(value, this.#uses12Hour() ? 1 : 2);
    } else {
      const isSecond = segment ? segment.dataset.part === 'second' : this.#dialPart === 'second';
      const input = isSecond ? this.#second : this.#minute;
      if (event.key === 'Home' || event.key === 'End') {
        input.value = this.#formatNumber(event.key === 'Home' ? 0 : 59, 2);
      } else {
        const next =
          (((this.#draftSeconds() + delta * this.#stepSeconds()) % 86400) + 86400) % 86400;
        this.#draft = fromSeconds(next, this.#showsSeconds());
        this.#renderDialog();
        if (dialButton) {
          const part = this.#dialPart === 'second' ? next % 60 : Math.floor(next / 60) % 60;
          this.#dial
            .querySelector<HTMLButtonElement>(`[data-hour="${Math.round(part / 5) % 12 || 12}"]`)
            ?.focus();
        }
        event.preventDefault();
        return;
      }
    }
    this.#draft = this.#draftIso();
    this.#renderDialog();
    if (dialButton) {
      const value = toSeconds(this.#draft) ?? 0;
      const nextHour = Math.floor(value / 3600);
      const nextMinute = this.#dialPart === 'second' ? value % 60 : Math.floor(value / 60) % 60;
      const position = isHour
        ? this.#uses12Hour()
          ? nextHour % 12 || 12
          : nextHour
        : Math.round(nextMinute / 5) % 12 || 12;
      this.#dial.querySelector<HTMLButtonElement>(`[data-hour="${position}"]`)?.focus();
    }
    event.preventDefault();
  };
  #draftSeconds(): number {
    const hour = Number(this.#toAsciiDigits(this.#hour.value)) || 0;
    const minute = clamp(Number(this.#toAsciiDigits(this.#minute.value)) || 0, 0, 59);
    const second = clamp(Number(this.#toAsciiDigits(this.#second.value)) || 0, 0, 59);
    let hour24 = hour;
    if (this.#uses12Hour()) {
      const selected = this.#periods
        .querySelector('[aria-checked="true"]')
        ?.getAttribute('data-period');
      hour24 = (hour % 12) + (selected === 'PM' ? 12 : 0);
    }
    return clamp(
      hour24 * 3600 + minute * 60 + second,
      toSeconds(this.min) ?? 0,
      toSeconds(this.max) ?? 86399,
    );
  }
  #draftIso(): string {
    return fromSeconds(this.#draftSeconds(), this.#showsSeconds());
  }
  #stepSeconds(): number {
    return Number.isInteger(this.step) && this.step > 0 ? this.step : 60;
  }
  #stepBase(): number {
    return toSeconds(this.min) ?? toSeconds(this.#defaultValue) ?? 0;
  }
  #showsSeconds(): boolean {
    return this.#stepSeconds() % 60 !== 0 || this.#stepBase() % 60 !== 0;
  }
  #uses12Hour(): boolean {
    if (this.hourCycle === 'h12') return true;
    if (this.hasAttribute('hour-cycle')) return false;
    try {
      const cycle = new Intl.DateTimeFormat(this.#locale(), {
        hour: 'numeric',
      }).resolvedOptions().hourCycle;
      return cycle === 'h11' || cycle === 'h12';
    } catch {
      return false;
    }
  }
  #locale(): string {
    return this.closest('[lang]')?.getAttribute('lang') || navigator.language || 'en';
  }
  #formatValue(value: string): string {
    const seconds = toSeconds(value);
    if (seconds === null) return '';
    const date = new Date(
      Date.UTC(2020, 0, 1, Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60),
    );
    return new Intl.DateTimeFormat(this.#locale(), {
      hour: 'numeric',
      minute: '2-digit',
      ...(this.#showsSeconds() || seconds % 60 ? { second: '2-digit' as const } : {}),
      hourCycle: this.#uses12Hour() ? 'h12' : 'h23',
      timeZone: 'UTC',
    }).format(date);
  }
  #formatHint(): string {
    return `${this.formatLabel}: ${this.#formatValue(this.#showsSeconds() ? '13:05:00' : '13:05')}`;
  }
  #toAsciiDigits(value: string): string {
    if (/^\p{ASCII}*$/u.test(value)) return value;
    const locale = this.#locale();
    if (locale !== this.#digitLocale) {
      const formatter = new Intl.NumberFormat(locale, { useGrouping: false });
      this.#digits = Array.from({ length: 10 }, (_, digit) => formatter.format(digit));
      this.#digitLocale = locale;
    }
    this.#digits.forEach((digit, index) => {
      value = value.replaceAll(digit, String(index));
    });
    return value;
  }
  #parseValue(text: string): number | null {
    let normalized = text.replace(/[\u200e\u200f\u061c]/g, '').trim();
    let pm = false;
    if (this.#uses12Hour()) {
      const amLabel = this.#periodLabel(0);
      const pmLabel = this.#periodLabel(12);
      const labels = [amLabel, pmLabel];
      const label = labels.find((item) => normalized.startsWith(item) || normalized.endsWith(item));
      if (!label) return null;
      pm = label === pmLabel;
      normalized = normalized.startsWith(label)
        ? normalized.slice(label.length).trim()
        : normalized.slice(0, -label.length).trim();
    }
    const parts = this.#toAsciiDigits(normalized).match(/^(\d{1,2})\D+(\d{2})(?:\D+(\d{2}))?$/);
    if (!parts || (this.#showsSeconds() && parts[3] === undefined)) return null;
    let hour = Number(parts[1]);
    const minute = Number(parts[2]);
    const second = Number(parts[3] ?? 0);
    if (minute > 59 || second > 59) return null;
    if (this.#uses12Hour()) {
      if (hour < 1 || hour > 12) return null;
      hour = (hour % 12) + (pm ? 12 : 0);
    } else if (hour > 23) return null;
    const result = hour * 3600 + minute * 60 + second;
    return this.#inBounds(result) ? result : null;
  }
  #periodLabel(hour: number): string {
    const date = new Date(Date.UTC(2020, 0, 1, hour));
    return (
      new Intl.DateTimeFormat(this.#locale(), { hour: 'numeric', hour12: true, timeZone: 'UTC' })
        .formatToParts(date)
        .find((part) => part.type === 'dayPeriod')?.value ?? (hour ? 'PM' : 'AM')
    );
  }
  #currentPeriod(hour24: number): string {
    return hour24 >= 12 ? this.#periodLabel(12) : this.#periodLabel(0);
  }
  #inBounds(value: number): boolean {
    const min = toSeconds(this.min);
    const max = toSeconds(this.max);
    return (min === null || value >= min) && (max === null || value <= max);
  }
  #segment(part: 'hour' | 'minute' | 'second'): HTMLInputElement {
    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'numeric';
    input.className = 'kpzi-time-picker__segment';
    input.dataset.part = part;
    input.setAttribute('role', 'spinbutton');
    return input;
  }
  #icon(name: string): HTMLElement {
    const icon = document.createElement('kpzi-icon');
    icon.setAttribute('name', name);
    return icon;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-time-picker': KpziTimePicker;
  }
}
