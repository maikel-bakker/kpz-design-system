import { FormControlController, KpziElement, bool, str } from '../../core';
import { positionAnchor } from '../../core/anchor';
import '../dialog';
import { datePickerHostStyles, datePickerStyles } from './kpzi-date-picker.css';

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY = 86_400_000;
const toDate = (value: string): Date | null => {
  const match = ISO.exec(value);
  if (!match) return null;
  const date = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3]));
  return date.getUTCFullYear() === +match[1] &&
    date.getUTCMonth() === +match[2] - 1 &&
    date.getUTCDate() === +match[3]
    ? date
    : null;
};
const iso = (date: Date): string => date.toISOString().slice(0, 10);
const addDays = (date: Date, days: number): Date => new Date(date.getTime() + days * DAY);
const monthDate = (year: number, month: number, day = 1): Date =>
  new Date(Date.UTC(year, month, day));

export const datePickerProps = {
  /** Visible field label. */ label: str(),
  /** ISO yyyy-mm-dd value, independent of time zones. */ value: str(),
  /** Form field name. */ name: str(),
  /** Inclusive ISO minimum date. */ min: str(),
  /** Inclusive ISO maximum date. */ max: str(),
  /** The field must contain a valid date. */ required: bool(),
  /** Disables the control. */ disabled: bool(),
  /** Use a modal dialog instead of the docked popover. */ modal: bool(),
  /** Locale used for display and week metadata; otherwise the nearest lang is used. */ locale:
    str(),
  /** Visible helper text. */ helper: str(),
  /** App-provided error text. */ error: str(),
  /** Disables Saturday and Sunday. */ disableWeekends: bool(),
};

export class KpziDatePicker extends KpziElement({
  props: datePickerProps,
  styles: [datePickerStyles, datePickerHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;
  readonly #input = document.createElement('input');
  readonly #button = document.createElement('button');
  readonly #field = document.createElement('div');
  readonly #helper = document.createElement('div');
  readonly #error = document.createElement('div');
  readonly #calendar = document.createElement('div');
  readonly #dialog = document.createElement('kpzi-dialog');
  readonly #form: FormControlController;
  readonly #heading = document.createElement('h2');
  readonly #grid = document.createElement('div');
  readonly #monthButton = document.createElement('button');
  readonly #prev = document.createElement('button');
  readonly #next = document.createElement('button');
  readonly #cancel = document.createElement('button');
  readonly #ok = document.createElement('button');
  #view = new Date();
  #selected: Date | null = null;
  #anchorDispose = () => {};
  #defaultValue = '';
  constructor() {
    super();
    this.#field.className = 'kpzi-date-picker';
    const label = document.createElement('label');
    label.className = 'kpzi-date-picker__label';
    this.#input.className = 'kpzi-date-picker__input';
    this.#input.type = 'text';
    this.#input.autocomplete = 'off';
    this.#button.type = 'button';
    this.#button.className = 'kpzi-date-picker__calendar-button';
    this.#button.setAttribute('aria-label', 'Choose date');
    this.#button.innerHTML = '<span aria-hidden="true">▣</span>';
    const control = document.createElement('div');
    control.className = 'kpzi-date-picker__control';
    control.append(this.#input, this.#button);
    label.append(this.#labelText(), control);
    this.#field.append(label, this.#helper, this.#error);
    this.#calendar.className = 'kpzi-calendar';
    this.#calendar.setAttribute('role', 'dialog');
    this.#calendar.setAttribute('aria-labelledby', 'calendar-heading');
    this.#heading.id = 'calendar-heading';
    this.#calendar.tabIndex = -1;
    this.#calendar.append(this.#heading, this.#calendarHeader(), this.#grid);
    this.#dialog.headline = 'Choose date';
    this.#dialog.append(this.#calendar);
    this.#cancel.type = 'button';
    this.#cancel.textContent = 'Cancel';
    this.#cancel.slot = 'actions';
    this.#cancel.className = 'kpzi-button kpzi-button--tertiary';
    this.#ok.type = 'button';
    this.#ok.textContent = 'OK';
    this.#ok.slot = 'actions';
    this.#ok.className = 'kpzi-button kpzi-button--tertiary';
    this.#dialog.append(this.#cancel, this.#ok);
    this.renderRoot.append(this.#field, this.#calendar, this.#dialog);
    this.#form = new FormControlController(this, {
      internals: this.attachInternals(),
      control: this.#input,
      helper: this.#helper,
      error: this.#error,
      onControlEvent: this.#onInput,
    });
    this.#input.addEventListener('blur', this.#onBlur);
    this.#input.addEventListener('keydown', this.#onInputKeydown);
    this.#button.addEventListener('click', () => this.openCalendar());
    this.#prev.addEventListener('click', () => this.changeMonth(-1));
    this.#next.addEventListener('click', () => this.changeMonth(1));
    this.#monthButton.addEventListener('click', () => this.toggleYears());
    this.#cancel.addEventListener('click', () => this.closeCalendar(false));
    this.#ok.addEventListener('click', () => this.closeCalendar(true));
    this.#calendar.addEventListener('click', this.#onCalendarClick);
    this.#calendar.addEventListener('keydown', this.#onCalendarKeydown);
    this.#dialog.addEventListener('close', () => this.closeCalendar(false));
    this.updateAll();
  }
  get defaultValue(): string {
    return this.#defaultValue;
  }
  set defaultValue(value: string) {
    this.#defaultValue = value;
  }
  get form(): HTMLFormElement | null {
    return this.#form.form;
  }
  get validity(): ValidityState {
    return this.#form.validity;
  }
  get validationMessage(): string {
    return this.#form.validationMessage;
  }
  checkValidity(): boolean {
    return this.#form.checkValidity();
  }
  reportValidity(): boolean {
    return this.#form.reportValidity();
  }
  #labelText(): HTMLSpanElement {
    const text = document.createElement('span');
    text.className = 'kpzi-date-picker__label-text';
    return text;
  }
  #calendarHeader(): HTMLElement {
    const header = document.createElement('div');
    header.className = 'kpzi-calendar__header';
    this.#prev.className = 'kpzi-calendar__nav';
    this.#prev.setAttribute('aria-label', 'Previous month');
    this.#prev.textContent = '‹';
    this.#next.className = 'kpzi-calendar__nav';
    this.#next.setAttribute('aria-label', 'Next month');
    this.#next.textContent = '›';
    this.#monthButton.className = 'kpzi-calendar__month';
    header.append(this.#prev, this.#monthButton, this.#next);
    return header;
  }
  #locale(): string {
    return (
      this.locale ||
      this.closest('[lang]')?.getAttribute('lang') ||
      document.documentElement.lang ||
      'en'
    );
  }
  #label(): HTMLSpanElement {
    return this.#field.querySelector('.kpzi-date-picker__label-text')!;
  }
  #firstDay(): number {
    try {
      return (
        ((new Intl.Locale(this.#locale()) as Intl.Locale & { weekInfo?: { firstDay: number } })
          .weekInfo?.firstDay ?? 1) % 7
      );
    } catch {
      return 1;
    }
  }
  #format(date: Date, options: Intl.DateTimeFormatOptions): string {
    return new Intl.DateTimeFormat(this.#locale(), options).format(date);
  }
  #isDisabled(date: Date): boolean {
    const value = iso(date);
    return (
      (!!this.min && value < this.min) ||
      (!!this.max && value > this.max) ||
      (this.disableWeekends && [0, 6].includes(date.getUTCDay()))
    );
  }
  #onInput = (): void => {
    this.value = this.#input.value;
    this.#sync();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  };
  #onBlur = (): void => {
    this.#commitTyped();
  };
  #onInputKeydown = (event: KeyboardEvent): void => {
    if (event.altKey && event.key === 'ArrowDown') {
      event.preventDefault();
      this.openCalendar();
    }
  };
  #commitTyped(): void {
    const parsed = this.#parse(this.#input.value);
    if (parsed) this.value = iso(parsed);
    this.#sync();
    if (parsed) this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }
  #parse(value: string): Date | null {
    const direct = toDate(value);
    if (direct) return direct;
    const parts = value.trim().split(/[./-]/).map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    const [a, b, c] = parts;
    const year = a > 31 ? a : c;
    const month = a > 31 ? b : a;
    const day = a > 31 ? c : b;
    return toDate(
      `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    );
  }
  #sync(): void {
    const date = toDate(this.value);
    this.#input.value = date ? this.#format(date, { dateStyle: 'short' }) : this.value;
    this.#input.name = this.name;
    this.#input.disabled = this.disabled;
    this.#input.required = this.required;
    this.#input.setAttribute('aria-invalid', this.#validationError() ? 'true' : 'false');
    this.#form.setFormValue(date && !this.#validationError() ? iso(date) : null);
    this.#form.sync({
      helper:
        this.helper ||
        `Format: ${this.#format(new Date(Date.UTC(2020, 11, 31)), { dateStyle: 'short' })}`,
      error: this.error || this.#validationError(),
    });
    this.#button.disabled = this.disabled;
    this.#label().textContent = this.label;
    this.renderCalendar();
  }
  #validationError(): string {
    if (this.required && !this.value) return 'Enter a date.';
    const date = toDate(this.value);
    if (this.value && !date) return 'Enter a valid date.';
    if (date && this.#isDisabled(date)) return 'Choose an available date.';
    return '';
  }
  protected override update(): void {
    this.#sync();
  }
  #onCalendarClick = (event: Event): void => {
    const target = event.target as HTMLElement;
    const day = target.closest<HTMLButtonElement>('[data-date]');
    if (!day || day.disabled) return;
    this.#select(toDate(day.dataset.date!)!);
  };
  #select(date: Date): void {
    if (this.#isDisabled(date)) return;
    this.#selected = date;
    this.value = iso(date);
    this.#sync();
    if (!this.modal) this.closeCalendar(true);
  }
  #onCalendarKeydown = (event: KeyboardEvent): void => {
    const target = event.target as HTMLElement;
    const current = toDate(target.getAttribute('data-date') || '') || this.#selected || new Date();
    let next: Date | null = null;
    if (event.key === 'ArrowLeft') next = addDays(current, document.dir === 'rtl' ? 1 : -1);
    if (event.key === 'ArrowRight') next = addDays(current, document.dir === 'rtl' ? -1 : 1);
    if (event.key === 'ArrowUp') next = addDays(current, -7);
    if (event.key === 'ArrowDown') next = addDays(current, 7);
    if (event.key === 'Home')
      next = addDays(current, -(current.getUTCDay() - this.#firstDay() + 7) % 7);
    if (event.key === 'End')
      next = addDays(current, 6 - ((current.getUTCDay() - this.#firstDay() + 7) % 7));
    if (event.key === 'PageUp')
      next = monthDate(
        current.getUTCFullYear(),
        current.getUTCMonth() - (event.shiftKey ? 12 : 1),
        current.getUTCDate(),
      );
    if (event.key === 'PageDown')
      next = monthDate(
        current.getUTCFullYear(),
        current.getUTCMonth() + (event.shiftKey ? 12 : 1),
        current.getUTCDate(),
      );
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeCalendar(false);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!this.#isDisabled(current)) this.#select(current);
      return;
    }
    if (next) {
      event.preventDefault();
      this.#view = next;
      this.renderCalendar();
      this.#focusDate(next);
    }
  };
  #focusDate(date: Date): void {
    queueMicrotask(() =>
      this.#grid.querySelector<HTMLElement>(`[data-date="${iso(date)}"]`)?.focus(),
    );
  }
  changeMonth(delta: number): void {
    this.#view = monthDate(this.#view.getUTCFullYear(), this.#view.getUTCMonth() + delta);
    this.renderCalendar();
  }
  toggleYears(): void {
    this.#monthButton.setAttribute(
      'aria-expanded',
      this.#monthButton.getAttribute('aria-expanded') !== 'true' ? 'true' : 'false',
    );
  }
  renderCalendar(): void {
    const view = this.#view;
    this.#heading.textContent = this.#format(view, { month: 'long', year: 'numeric' });
    this.#monthButton.textContent = this.#heading.textContent;
    this.#grid.replaceChildren();
    this.#grid.className = 'kpzi-calendar__grid';
    this.#grid.setAttribute('role', 'grid');
    const first = this.#firstDay();
    const headerRow = document.createElement('div');
    headerRow.className = 'kpzi-calendar__row';
    headerRow.setAttribute('role', 'row');
    for (let i = 0; i < 7; i++) {
      const header = document.createElement('span');
      header.className = 'kpzi-calendar__weekday';
      header.setAttribute('role', 'columnheader');
      header.textContent = this.#format(monthDate(2020, 5, ((first + i) % 7) + 7), {
        weekday: 'short',
      });
      headerRow.append(header);
    }
    this.#grid.append(headerRow);
    const start = monthDate(view.getUTCFullYear(), view.getUTCMonth(), 1);
    const offset = (start.getUTCDay() - first + 7) % 7;
    for (let i = 0; i < 42; i++) {
      if (i % 7 === 0) {
        const row = document.createElement('div');
        row.className = 'kpzi-calendar__row';
        row.setAttribute('role', 'row');
        this.#grid.append(row);
      }
      const date = addDays(start, i - offset);
      const cell = document.createElement('div');
      cell.setAttribute('role', 'gridcell');
      cell.dataset.date = iso(date);
      const day = document.createElement('button');
      day.type = 'button';
      day.className = 'kpzi-calendar__day';
      day.dataset.date = iso(date);
      day.textContent = String(date.getUTCDate());
      day.setAttribute(
        'aria-label',
        `${day.textContent}, ${this.#format(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`,
      );
      if (this.#isDisabled(date)) {
        day.disabled = true;
        day.setAttribute('aria-disabled', 'true');
      }
      if (this.value === iso(date)) {
        cell.setAttribute('aria-selected', 'true');
        day.classList.add('kpzi-calendar__day--selected');
      }
      if (iso(date) === iso(new Date())) day.setAttribute('aria-current', 'date');
      if (date.getUTCMonth() !== view.getUTCMonth())
        day.classList.add('kpzi-calendar__day--outside');
      cell.append(day);
      this.#grid.lastElementChild!.append(cell);
    }
  }
  openCalendar(): void {
    if (this.disabled) return;
    this.#selected = toDate(this.value) || new Date();
    this.#view = monthDate(this.#selected.getUTCFullYear(), this.#selected.getUTCMonth());
    this.renderCalendar();
    this.#button.setAttribute('aria-expanded', 'true');
    if (this.modal) this.#dialog.showModal();
    else {
      this.#calendar.setAttribute('popover', 'auto');
      this.#calendar.showPopover();
      this.#anchorDispose();
      this.#anchorDispose = positionAnchor(this.#button, this.#calendar, {
        placement: 'block-end-start',
      });
    }
    this.#focusDate(this.#selected);
    this.dispatchEvent(new Event('toggle', { bubbles: true, composed: true }));
  }
  closeCalendar(commit: boolean): void {
    if (commit && this.#selected && !this.#isDisabled(this.#selected)) {
      this.value = iso(this.#selected);
      this.#sync();
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }
    if (this.#dialog.open) this.#dialog.close();
    if (this.#calendar.matches(':popover-open')) this.#calendar.hidePopover();
    this.#anchorDispose();
    this.#button.setAttribute('aria-expanded', 'false');
    this.#button.focus();
  }
}
declare global {
  interface HTMLElementTagNameMap {
    'kpzi-date-picker': KpziDatePicker;
  }
}
