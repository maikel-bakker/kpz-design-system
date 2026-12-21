import { FormControlController, KpziElement, bool, num, str } from '../../core';
import { positionAnchor } from '../../core/anchor';
import '../dialog';
import type { KpziDialog } from '../dialog/kpzi-dialog';
import '../icon';
import '../../icons/calendar-today';
import '../../icons/chevron-backward';
import '../../icons/chevron-forward';
import { dateRangePickerHostStyles, dateRangePickerStyles } from './kpzi-date-range-picker.css';
import {
  addDays,
  addMonths,
  firstDayOfWeek,
  isoDate,
  parseDate,
  parseIsoDate,
  startOfWeekOffset,
} from '../../core/dates';

/**
 * The public API, declared once. Observed attributes, accessors, React props and JSX types derive
 * from it. Both values are plain ISO `yyyy-mm-dd` dates: no time and no time zone.
 */
export const dateRangePickerProps = {
  /** Required. The visible label. */
  label: str(),
  /** The start date as ISO `yyyy-mm-dd`, or empty. */
  start: str(),
  /** The end date as ISO `yyyy-mm-dd`, or empty. */
  end: str(),
  /** Base form name. Derives `<name>-start` and `<name>-end`. */
  name: str(),
  /** Form name for the start entry. */
  startName: str(),
  /** Form name for the end entry. */
  endName: str(),
  /** The earliest date that can be chosen, ISO. */
  min: str(),
  /** The latest date that can be chosen, ISO. */
  max: str(),
  required: bool(),
  disabled: bool(),
  /** Choose in a modal dialog with Cancel and OK, instead of the calendar below the fields. */
  modal: bool(),
  /** BCP 47 locale for the format, month and weekday names and the first day of the week. Default: the nearest `lang`. */
  locale: str(),
  /** Helper text. Default: the expected format, "Format: 31/12/2020" in the locale. */
  helper: str(),
  /** Error text, set by the app; shown instead of the helper text and marks the field invalid. */
  error: str(),
  /** Saturdays and Sundays cannot be chosen. */
  disableWeekends: bool(),
  /** The first day of the week, 0 (Sunday) to 6 (Saturday); 7 is also Sunday. Default: the locale's. */
  firstDayOfWeek: num(null),
  /** The calendar button's name and the modal dialog's headline. Default "Choose dates". */
  chooseLabel: str(),
  /** Default "Previous month". */
  previousMonthLabel: str(),
  /** Default "Next month". */
  nextMonthLabel: str(),
  /** The modal dialog's dismiss button. Default "Cancel". */
  cancelLabel: str(),
  /** The modal dialog's confirm button. Default "OK". */
  confirmLabel: str(),
};

let warnedMissingLabel = false;

/** The props the open calendar shows: a change to one of them redraws it. */
const CALENDAR_PROPS = new Set<string>([
  'start',
  'end',
  'min',
  'max',
  'locale',
  'disableWeekends',
  'firstDayOfWeek',
  'isDateDisabled',
  'previousMonthLabel',
  'nextMonthLabel',
]);

/**
 * `<kpzi-date-range-picker>`: two date fields with a range calendar.
 *
 * The field is a text field: type a date in the locale's short format or as ISO, or open the
 * calendar with the button (or Alt+Down Arrow). The calendar opens below the fields, or in a
 * modal dialog with `modal`. Its days are a grid: arrow keys move by day and week, Home and End
 * to the start and end of the week, Page Up and Page Down by month (with Shift, by year), Enter
 * or Space chooses, Escape closes and returns focus to the button.
 *
 * Form-associated: submits two ISO entries under explicit start/end names. `name="stay"` derives
 * `stay-start` and `stay-end`. An incomplete or reversed range is invalid.
 *
 * @fires input - When either endpoint changes as the user types or chooses.
 * @fires change - When the user commits a range.
 * @fires toggle - When the calendar opens or closes. Read `open`.
 */
export class KpziDateRangePicker extends KpziElement({
  props: dateRangePickerProps,
  styles: [...dateRangePickerStyles, dateRangePickerHostStyles],
  shadow: { mode: 'open', delegatesFocus: true },
}) {
  static formAssociated = true;

  readonly #internals = this.attachInternals();
  #isDateDisabled: ((date: string) => boolean) | null = null;

  /**
   * Marks other dates as unavailable, such as holidays or booked days: called with each date as
   * ISO `yyyy-mm-dd`, it returns `true` for a date that cannot be chosen. A JavaScript property,
   * not an attribute; set it again (or to `null`) when the dates it depends on change.
   */
  get isDateDisabled(): ((date: string) => boolean) | null {
    return this.#isDateDisabled;
  }

  set isDateDisabled(callback: ((date: string) => boolean) | null) {
    this.#isDateDisabled = typeof callback === 'function' ? callback : null;
    this.update(new Set(['isDateDisabled']));
  }
  readonly #form: FormControlController;
  readonly #field = document.createElement('div');
  readonly #legend = document.createElement('div');
  readonly #startLabel = document.createElement('label');
  readonly #endLabel = document.createElement('label');
  readonly #startInput = document.createElement('input');
  readonly #endInput = document.createElement('input');
  readonly #toggle = document.createElement('button');
  readonly #calendar = document.createElement('div');
  readonly #heading = document.createElement('h2');
  readonly #previous = document.createElement('button');
  readonly #next = document.createElement('button');
  readonly #weekdays = document.createElement('tr');
  readonly #days = document.createElement('tbody');
  readonly #dialog: KpziDialog = document.createElement('kpzi-dialog');
  readonly #cancel = document.createElement('button');
  readonly #confirm = document.createElement('button');

  /** The first day of the month shown. */
  #month = new Date(0);
  /** The day that holds keyboard focus in the grid (the roving tab stop). */
  #active = new Date(0);
  /** In the modal: the day chosen but not yet confirmed. */
  #pendingStart: Date | null = null;
  #pendingEnd: Date | null = null;
  /** Typed text that is not a date; the endpoint stays empty while it is shown. */
  #draftStart: string | null = null;
  #draftEnd: string | null = null;
  #typing = false;
  #editing: 'start' | 'end' = 'start';
  #open = false;
  #openAtPress = false;
  #anchorDispose = (): void => {};
  #defaultStart: string | undefined;
  #defaultEnd: string | undefined;

  constructor() {
    super();
    const field = this.#field;
    field.className = 'kpzi-text-field kpzi-date-range-picker';
    this.#legend.className = 'kpzi-date-range-picker__legend';
    this.#startLabel.className = 'kpzi-text-field__label';
    this.#startLabel.htmlFor = 'start-input';
    this.#endLabel.className = 'kpzi-text-field__label';
    this.#endLabel.htmlFor = 'end-input';
    for (const [input, id] of [
      [this.#startInput, 'start-input'],
      [this.#endInput, 'end-input'],
    ] as const) {
      input.id = id;
      input.className = 'kpzi-text-field__input kpzi-date-range-picker__input';
      input.type = 'text';
      input.autocomplete = 'off';
      input.inputMode = 'numeric';
    }

    this.#toggle.type = 'button';
    this.#toggle.className = 'kpzi-icon-button kpzi-date-range-picker__toggle';
    this.#toggle.setAttribute('aria-haspopup', 'dialog');
    this.#toggle.setAttribute('aria-expanded', 'false');
    this.#toggle.append(icon('calendar-today'));

    const control = document.createElement('div');
    control.className = 'kpzi-text-field__control';
    control.append(this.#startInput, this.#toggle);

    const helper = document.createElement('div');
    helper.className = 'kpzi-text-field__helper';
    helper.id = 'helper';
    const error = document.createElement('div');
    error.className = 'kpzi-text-field__error';
    error.id = 'error';
    this.#legend.textContent = this.label;
    this.#startLabel.append(this.#labelText('Start date'), control);
    const endControl = document.createElement('div');
    endControl.className = 'kpzi-text-field__control';
    endControl.append(this.#endInput);
    this.#endLabel.append(this.#labelText('End date'), endControl);
    field.append(this.#legend, this.#startLabel, this.#endLabel, helper, error);

    // The calendar: built once, moved into the popover or the dialog when it opens.
    this.#calendar.className = 'kpzi-calendar';
    this.#calendar.setAttribute('role', 'dialog');
    this.#calendar.setAttribute('aria-labelledby', 'month');
    this.#heading.className = 'kpzi-calendar__heading';
    this.#heading.id = 'month';
    this.#heading.setAttribute('aria-live', 'polite');
    for (const [button, name] of [
      [this.#previous, 'chevron-backward'],
      [this.#next, 'chevron-forward'],
    ] as const) {
      button.type = 'button';
      button.className = 'kpzi-icon-button';
      button.append(icon(name));
    }
    const header = document.createElement('div');
    header.className = 'kpzi-calendar__header';
    header.append(this.#previous, this.#heading, this.#next);
    const grid = document.createElement('table');
    grid.className = 'kpzi-calendar__grid';
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-labelledby', 'month');
    const head = document.createElement('thead');
    head.append(this.#weekdays);
    grid.append(head, this.#days);
    this.#calendar.append(header, grid);

    for (const button of [this.#cancel, this.#confirm]) {
      button.type = 'button';
      button.slot = 'actions';
      button.className = 'kpzi-button kpzi-button--tertiary';
    }
    this.#dialog.append(this.#cancel, this.#confirm);

    this.renderRoot.append(field, this.#dialog);

    this.#form = new FormControlController(this, {
      internals: this.#internals,
      control: this.#startInput,
      helper,
      error,
      onControlEvent: this.#onControlEvent,
    });

    this.#endInput.addEventListener('input', this.#onControlEvent);
    this.#startInput.addEventListener('blur', this.#onBlur);
    this.#endInput.addEventListener('blur', this.#onBlur);
    this.#startInput.addEventListener('keydown', this.#onInputKeydown);
    this.#endInput.addEventListener('keydown', this.#onInputKeydown);
    // A press on the button while the calendar is open light-dismisses the popover first, so
    // read whether it was open at pointerdown: that press closes it rather than reopening it.
    this.#toggle.addEventListener('pointerdown', () => (this.#openAtPress = this.#open));
    this.#toggle.addEventListener('click', () => {
      const wasOpen = this.#open || this.#openAtPress;
      this.#openAtPress = false;
      if (wasOpen) this.hide();
      else this.show();
    });
    this.#previous.addEventListener('click', () => this.#moveMonth(-1));
    this.#next.addEventListener('click', () => this.#moveMonth(1));
    this.#days.addEventListener('click', this.#onDayClick);
    this.#calendar.addEventListener('keydown', this.#onCalendarKeydown);
    this.#calendar.addEventListener('toggle', this.#onPopoverToggle);
    this.#cancel.addEventListener('click', () => this.#dialog.close());
    this.#confirm.addEventListener('click', () => {
      if (this.#pendingStart && this.#pendingEnd)
        this.#choose(this.#pendingStart, this.#pendingEnd);
      this.#dialog.close();
    });
    this.#dialog.addEventListener('close', () => this.#closed());
    this.updateAll();
  }

  connectedCallback(): void {
    // A callback set before the element was defined is an own property that hides the accessor.
    if (Object.hasOwn(this, 'isDateDisabled')) {
      const callback = (this as { isDateDisabled?: unknown }).isDateDisabled;
      delete (this as { isDateDisabled?: unknown }).isDateDisabled;
      this.isDateDisabled = callback as ((date: string) => boolean) | null;
    }
    this.#defaultStart ??= this.start;
    this.#defaultEnd ??= this.end;
    this.#form.connected();
    // The locale can come from an ancestor's `lang`, known only once connected.
    this.update(new Set());
    queueMicrotask(() => {
      if (!warnedMissingLabel && !this.label) {
        warnedMissingLabel = true;
        console.warn('<kpzi-date-range-picker>: set `label`; it names the field.', this);
      }
    });
  }

  disconnectedCallback(): void {
    this.#anchorDispose();
  }

  formDisabledCallback(disabled: boolean): void {
    this.#form.setFormDisabled(disabled);
    this.update(new Set());
  }

  formResetCallback(): void {
    this.#draftStart = null;
    this.#draftEnd = null;
    this.start = this.#defaultStart ?? '';
    this.end = this.#defaultEnd ?? '';
    this.update(new Set());
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') {
      try {
        const stateValue = JSON.parse(state) as { start?: string; end?: string };
        this.start = stateValue.start ?? '';
        this.end = stateValue.end ?? '';
      } catch {
        // Ignore state from an older version.
      }
    }
  }

  // ---- Public API ----

  /** Whether the calendar is open. */
  get open(): boolean {
    return this.#open;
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

  /** Opens the calendar on the chosen date, or today, and moves focus to that day. */
  show(): void {
    if (this.#open || this.#form.isDisabled) return;
    const start = this.#clamp(parseIsoDate(this.start) ?? today());
    this.#active = start;
    this.#pendingStart = parseIsoDate(this.start);
    this.#pendingEnd = parseIsoDate(this.end);
    this.#month = startOfMonth(start);
    this.#renderCalendar();
    this.#open = true;
    this.#toggle.setAttribute('aria-expanded', 'true');
    if (this.modal) {
      this.#calendar.removeAttribute('popover');
      this.#calendar.classList.add('kpzi-calendar--embedded');
      this.#dialog.append(this.#calendar);
      this.#dialog.showModal();
    } else {
      this.#calendar.classList.remove('kpzi-calendar--embedded');
      this.#calendar.setAttribute('popover', 'auto');
      this.renderRoot.append(this.#calendar);
      this.#calendar.showPopover();
      // Below the whole field, so the helper text stays visible.
      this.#anchorDispose = positionAnchor(this.#field, this.#calendar, {
        placement: 'block-end-start',
      });
    }
    this.#focusActive();
    this.dispatchEvent(new Event('toggle'));
  }

  /** Closes the calendar without choosing, and returns focus to the calendar button. */
  hide(): void {
    if (!this.#open) return;
    if (this.modal) this.#dialog.close();
    else this.#calendar.hidePopover();
  }

  // ---- Rendering ----

  protected override update(changed: ReadonlySet<string> = new Set()): void {
    const start = parseIsoDate(this.start);
    const end = parseIsoDate(this.end);
    if (changed.has('start') && this.start) this.#draftStart = null;
    if (changed.has('end') && this.end) this.#draftEnd = null;
    if (!this.#typing) {
      this.#startInput.value =
        this.#draftStart ?? (start ? this.#format(start, { dateStyle: 'short' }) : '');
      this.#endInput.value =
        this.#draftEnd ?? (end ? this.#format(end, { dateStyle: 'short' }) : '');
    }
    const disabled = this.#form.isDisabled;
    this.#startInput.name = this.startName || (this.name ? `${this.name}-start` : '');
    this.#endInput.name = this.endName || (this.name ? `${this.name}-end` : '');
    this.#startInput.disabled = disabled;
    this.#endInput.disabled = disabled;
    this.#startInput.required = this.required;
    this.#endInput.required = this.required;
    this.#toggle.disabled = disabled;
    this.#legend.textContent = this.label;
    this.#startLabel.firstChild?.replaceWith(this.#labelText('Start date'));
    this.#endLabel.firstChild?.replaceWith(this.#labelText('End date'));

    const choose = this.chooseLabel || 'Choose dates';
    this.#toggle.setAttribute('aria-label', choose);
    this.#dialog.headline = choose;
    this.#previous.setAttribute('aria-label', this.previousMonthLabel || 'Previous month');
    this.#next.setAttribute('aria-label', this.nextMonthLabel || 'Next month');
    this.#cancel.textContent = this.cancelLabel || 'Cancel';
    this.#confirm.textContent = this.confirmLabel || 'OK';

    const values = new FormData();
    const valid = !this.#constraint(start, end);
    if (valid && this.#startInput.name && start)
      values.append(this.#startInput.name, isoDate(start));
    if (valid && this.#endInput.name && end) values.append(this.#endInput.name, isoDate(end));
    this.#form.setFormValue(
      values.has(this.#startInput.name) || values.has(this.#endInput.name) ? values : null,
      JSON.stringify({ start: this.start, end: this.end }),
    );
    this.#form.sync({
      helper:
        this.helper ||
        `Format: ${this.#format(new Date(Date.UTC(2020, 11, 31)), { dateStyle: 'short' })}`,
      error: this.error,
    });
    // The date's own constraints, on top of the inner input's (`required`): typed text that is
    // not a date, and a date outside `min`, `max` or the allowed days. Like the native date
    // input's, they set validity but are not shown; the field shows only `error` (#80).
    const constraint = this.#constraint(start, end);
    if (constraint && !this.error && !this.#form.isDisabled) {
      this.#internals.setValidity(constraint.flags, constraint.message, this.#startInput);
    }
    if (this.#open && [...changed].some((key) => CALENDAR_PROPS.has(key))) this.#renderCalendar();
  }

  #constraint(
    start: Date | null,
    end: Date | null,
  ): { flags: ValidityStateFlags; message: string } | null {
    if (this.#draftStart !== null || this.#draftEnd !== null)
      return { flags: { badInput: true }, message: 'Enter valid dates.' };
    if (this.required && (!start || !end))
      return { flags: { valueMissing: true }, message: 'Enter a start and end date.' };
    if (start && end && end < start)
      return { flags: { customError: true }, message: 'End date must be after start date.' };
    const date = start ?? end;
    if (!date) return null;
    const iso = isoDate(date);
    if (this.min && iso < this.min)
      return { flags: { rangeUnderflow: true }, message: 'Choose a later date.' };
    if (this.max && iso > this.max)
      return { flags: { rangeOverflow: true }, message: 'Choose an earlier date.' };
    if ((start && this.#isUnavailable(start)) || (end && this.#isUnavailable(end)))
      return { flags: { customError: true }, message: 'Choose an available date.' };
    return null;
  }

  #labelText(text: string): Text {
    return document.createTextNode(text);
  }

  #renderCalendar(): void {
    const hadFocus = this.#days.contains(this.shadowRoot?.activeElement ?? null);
    this.#heading.textContent = this.#format(this.#month, { month: 'long', year: 'numeric' });
    const firstDay = this.#weekStart();
    const weekStart = addDays(this.#month, -startOfWeekOffset(this.#month, firstDay));

    this.#weekdays.replaceChildren(
      ...Array.from({ length: 7 }, (_, i) => {
        const day = addDays(weekStart, i);
        const th = document.createElement('th');
        th.className = 'kpzi-calendar__weekday';
        th.scope = 'col';
        th.abbr = this.#format(day, { weekday: 'long' });
        th.textContent = this.#format(day, { weekday: 'narrow' });
        return th;
      }),
    );

    const chosen = this.#modalChoice();
    const todayIso = isoDate(today());
    const rows: HTMLTableRowElement[] = [];
    for (let week = 0; week < 6; week++) {
      const row = document.createElement('tr');
      for (let i = 0; i < 7; i++) {
        const date = addDays(weekStart, week * 7 + i);
        const cell = document.createElement('td');
        if (date.getUTCMonth() === this.#month.getUTCMonth()) {
          cell.setAttribute('role', 'gridcell');
          const iso = isoDate(date);
          const isStart = chosen.start === iso;
          const isEnd = chosen.end === iso;
          const start = parseIsoDate(chosen.start);
          const end = parseIsoDate(chosen.end);
          const inRange = !!start && !!end && date > start && date < end;
          cell.setAttribute('aria-selected', String(isStart || isEnd));
          if (isStart) cell.classList.add('kpzi-calendar__cell--range-start');
          if (isEnd) cell.classList.add('kpzi-calendar__cell--range-end');
          if (inRange) cell.classList.add('kpzi-calendar__cell--in-range');
          const day = document.createElement('button');
          day.type = 'button';
          day.className = 'kpzi-calendar__day';
          day.dataset.date = iso;
          day.tabIndex = iso === isoDate(this.#active) ? 0 : -1;
          day.textContent = this.#format(date, { day: 'numeric' });
          day.setAttribute(
            'aria-label',
            `${this.#format(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${isStart ? ', start date' : isEnd ? ', end date' : inRange ? ', in range' : ''}`,
          );
          if (iso === todayIso) day.setAttribute('aria-current', 'date');
          // aria-disabled, not disabled: keyboard focus still moves through unavailable days.
          if (this.#isUnavailable(date)) day.setAttribute('aria-disabled', 'true');
          cell.append(day);
        }
        row.append(cell);
      }
      // A sixth week that is entirely in the next month stays out.
      if (week < 5 || row.querySelector('button')) rows.push(row);
    }
    this.#days.replaceChildren(...rows);
    if (hadFocus) this.#focusActive();
  }

  // ---- Events ----

  #onControlEvent = (event: Event): void => {
    if (event.type !== 'input') return;
    this.#typing = true;
    const input = event.target as HTMLInputElement;
    this.#editing = input === this.#endInput ? 'end' : 'start';
    const text = input.value.trim();
    const parsed = text ? parseDate(text, this.#locale()) : null;
    const draft = text && !parsed ? input.value : null;
    if (this.#editing === 'start') {
      this.#draftStart = draft;
      this.start = parsed ? isoDate(parsed) : '';
    } else {
      this.#draftEnd = draft;
      this.end = parsed ? isoDate(parsed) : '';
    }
    this.update(new Set());
  };

  #onBlur = (): void => {
    this.#typing = false;
    this.update(new Set());
  };

  #onInputKeydown = (event: KeyboardEvent): void => {
    if (event.altKey && event.key === 'ArrowDown') {
      event.preventDefault();
      this.show();
    }
  };

  #onDayClick = (event: Event): void => {
    const day = (event.target as Element).closest<HTMLButtonElement>('.kpzi-calendar__day');
    const date = day && parseIsoDate(day.dataset.date ?? '');
    if (!date || this.#isUnavailable(date)) return;
    this.#active = date;
    this.#pick(date);
  };

  #onCalendarKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && !this.modal) {
      // Closed here rather than by the popover's own Escape, so the press is handled once and
      // the page's Escape listeners don't also see it. The modal dialog handles its own Escape.
      event.preventDefault();
      event.stopPropagation();
      this.hide();
      return;
    }
    const target = event.target as HTMLElement;
    if (!target.classList.contains('kpzi-calendar__day')) return;
    const forward = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const firstDay = this.#weekStart();
    const active = this.#active;
    let next: Date;
    switch (event.key) {
      case 'ArrowRight':
        next = addDays(active, forward);
        break;
      case 'ArrowLeft':
        next = addDays(active, -forward);
        break;
      case 'ArrowDown':
        next = addDays(active, 7);
        break;
      case 'ArrowUp':
        next = addDays(active, -7);
        break;
      case 'Home':
        next = addDays(active, -startOfWeekOffset(active, firstDay));
        break;
      case 'End':
        next = addDays(active, 6 - startOfWeekOffset(active, firstDay));
        break;
      case 'PageUp':
        next = addMonths(active, event.shiftKey ? -12 : -1);
        break;
      case 'PageDown':
        next = addMonths(active, event.shiftKey ? 12 : 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!this.#isUnavailable(active)) this.#pick(active);
        return;
      default:
        return;
    }
    event.preventDefault();
    this.#active = next;
    this.#month = startOfMonth(next);
    this.#renderCalendar();
    this.#focusActive();
  };

  #onPopoverToggle = (event: Event): void => {
    if ((event as ToggleEvent).newState === 'closed') this.#closed();
  };

  // ---- Internals ----

  /** A day was chosen in the grid: the docked calendar commits it; the modal waits for OK. */
  #pick(date: Date): void {
    if (this.modal) {
      if (!this.#pendingStart || this.#pendingEnd) {
        this.#pendingStart = date;
        this.#pendingEnd = null;
      } else if (date < this.#pendingStart) {
        this.#pendingStart = date;
        this.#pendingEnd = null;
      } else {
        this.#pendingEnd = date;
      }
      this.#renderCalendar();
      this.#focusActive();
      return;
    }
    if (!this.#pendingStart || this.#pendingEnd) {
      this.#pendingStart = date;
      this.#pendingEnd = null;
      this.#renderCalendar();
      return;
    }
    if (date < this.#pendingStart) {
      this.#pendingStart = date;
      this.#renderCalendar();
      return;
    }
    this.#pendingEnd = date;
    this.#choose(this.#pendingStart, date);
    this.hide();
  }

  #choose(start: Date, end: Date): void {
    const startIso = isoDate(start);
    const endIso = isoDate(end);
    if (startIso === this.start && endIso === this.end) return;
    this.#draftStart = null;
    this.#draftEnd = null;
    this.start = startIso;
    this.end = endIso;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #closed(): void {
    if (!this.#open) return;
    this.#open = false;
    this.#anchorDispose();
    this.#anchorDispose = () => {};
    this.#pendingStart = null;
    this.#pendingEnd = null;
    this.#toggle.setAttribute('aria-expanded', 'false');
    this.#toggle.focus();
    this.dispatchEvent(new Event('toggle'));
  }

  #modalChoice(): { start: string; end: string } {
    if (this.modal)
      return {
        start: this.#pendingStart ? isoDate(this.#pendingStart) : '',
        end: this.#pendingEnd ? isoDate(this.#pendingEnd) : '',
      };
    return { start: this.start, end: this.end };
  }

  #moveMonth(delta: number): void {
    this.#month = addMonths(this.#month, delta);
    // Keep the roving tab stop in the month shown, on the same day number where it exists.
    this.#active = this.#clamp(addMonths(this.#active, delta));
    this.#renderCalendar();
  }

  #focusActive(): void {
    this.#days.querySelector<HTMLButtonElement>(`[data-date="${isoDate(this.#active)}"]`)?.focus();
  }

  #clamp(date: Date): Date {
    const min = parseIsoDate(this.min);
    const max = parseIsoDate(this.max);
    if (min && date < min) return min;
    if (max && date > max) return max;
    return date;
  }

  #isUnavailable(date: Date): boolean {
    const iso = isoDate(date);
    const min = parseIsoDate(this.min);
    const max = parseIsoDate(this.max);
    if (min && iso < isoDate(min)) return true;
    if (max && iso > isoDate(max)) return true;
    if (this.disableWeekends && (date.getUTCDay() === 0 || date.getUTCDay() === 6)) return true;
    return this.#isDateDisabled?.(iso) === true;
  }

  #weekStart(): number {
    const day = this.firstDayOfWeek;
    if (day !== null && Number.isInteger(day) && day >= 0 && day <= 7) return day % 7;
    return firstDayOfWeek(this.#locale());
  }

  #locale(): string {
    return this.locale || this.closest('[lang]')?.getAttribute('lang') || 'en';
  }

  #format(date: Date, options: Intl.DateTimeFormatOptions): string {
    return new Intl.DateTimeFormat(this.#locale(), { ...options, timeZone: 'UTC' }).format(date);
  }
}

function icon(name: string): HTMLElement {
  const element = document.createElement('kpzi-icon');
  element.setAttribute('name', name);
  return element;
}

function today(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

function startOfMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

declare global {
  interface HTMLElementTagNameMap {
    'kpzi-date-range-picker': KpziDateRangePicker;
  }
}
