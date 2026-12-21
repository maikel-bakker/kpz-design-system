import { addDays, addMonths, isoDate, startOfWeekOffset } from './dates';

export interface CalendarGridOptions {
  month: Date;
  active: Date;
  locale: string;
  firstDay: number;
  selected: (date: Date, iso: string) => boolean;
  disabled: (date: Date) => boolean;
  label: (date: Date, iso: string) => string;
  decorateCell?: (cell: HTMLTableCellElement, date: Date, iso: string) => void;
}

/** Renders the shared weekday header, six-week grid, roving tab stop, and day semantics. */
export function renderCalendarGrid(
  weekdays: HTMLTableRowElement,
  days: HTMLTableSectionElement,
  options: CalendarGridOptions,
): void {
  const weekStart = addDays(options.month, -startOfWeekOffset(options.month, options.firstDay));
  const format = (date: Date, dateOptions: Intl.DateTimeFormatOptions): string =>
    new Intl.DateTimeFormat(options.locale, { ...dateOptions, timeZone: 'UTC' }).format(date);
  weekdays.replaceChildren(
    ...Array.from({ length: 7 }, (_, index) => {
      const day = addDays(weekStart, index);
      const th = document.createElement('th');
      th.className = 'kpzi-calendar__weekday';
      th.scope = 'col';
      th.abbr = format(day, { weekday: 'long' });
      th.textContent = format(day, { weekday: 'narrow' });
      return th;
    }),
  );
  const today = isoDate(
    new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())),
  );
  const rows: HTMLTableRowElement[] = [];
  for (let week = 0; week < 6; week++) {
    const row = document.createElement('tr');
    for (let index = 0; index < 7; index++) {
      const date = addDays(weekStart, week * 7 + index);
      const cell = document.createElement('td');
      if (date.getUTCMonth() === options.month.getUTCMonth()) {
        cell.setAttribute('role', 'gridcell');
        const iso = isoDate(date);
        cell.setAttribute('aria-selected', String(options.selected(date, iso)));
        options.decorateCell?.(cell, date, iso);
        const day = document.createElement('button');
        day.type = 'button';
        day.className = 'kpzi-calendar__day';
        day.dataset.date = iso;
        day.tabIndex = iso === isoDate(options.active) ? 0 : -1;
        day.textContent = format(date, { day: 'numeric' });
        day.setAttribute('aria-label', options.label(date, iso));
        if (iso === today) day.setAttribute('aria-current', 'date');
        if (options.disabled(date)) day.setAttribute('aria-disabled', 'true');
        cell.append(day);
      }
      row.append(cell);
    }
    if (week < 5 || row.querySelector('button')) rows.push(row);
  }
  days.replaceChildren(...rows);
}

/** Shared keyboard movement for date-picker calendar grids. */
export function moveCalendarDate(
  active: Date,
  key: string,
  firstDay: number,
  direction: 'ltr' | 'rtl',
  shiftKey = false,
): Date | null {
  const forward = direction === 'rtl' ? -1 : 1;
  switch (key) {
    case 'ArrowRight':
      return addDays(active, forward);
    case 'ArrowLeft':
      return addDays(active, -forward);
    case 'ArrowDown':
      return addDays(active, 7);
    case 'ArrowUp':
      return addDays(active, -7);
    case 'Home':
      return addDays(active, -startOfWeekOffset(active, firstDay));
    case 'End':
      return addDays(active, 6 - startOfWeekOffset(active, firstDay));
    case 'PageUp':
      return addMonths(active, shiftKey ? -12 : -1);
    case 'PageDown':
      return addMonths(active, shiftKey ? 12 : 1);
    default:
      return null;
  }
}
