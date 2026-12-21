/**
 * Plain-date helpers for the date picker: a date is a `Date` at midnight UTC, so arithmetic and
 * formatting never cross a time zone. The value format is ISO `yyyy-mm-dd`, like
 * `<input type="date">`. Gregorian calendar only.
 */

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/** `y-m-d` as a plain date, or null when the day does not exist (2026-02-30). */
export function plainDate(year: number, month: number, day: number): Date | null {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;
  if (year < 1 || year > 9999) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCFullYear(year);
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
}

/** Parses ISO `yyyy-mm-dd`; anything else, or a day that does not exist, is null. */
export function parseIsoDate(value: string): Date | null {
  const match = ISO.exec(value);
  return match ? plainDate(+match[1], +match[2], +match[3]) : null;
}

/** The ISO `yyyy-mm-dd` form of a plain date. */
export function isoDate(date: Date): string {
  const y = String(date.getUTCFullYear()).padStart(4, '0');
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000);
}

/** Moves by whole months, keeping the day where it exists and the month's last day otherwise. */
export function addMonths(date: Date, months: number): Date {
  const first = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(date.getUTCDate(), last)),
  );
}

/** The first day of the week for a locale, 0 (Sunday) to 6, from `Intl.Locale` week info; Monday when unknown. */
export function firstDayOfWeek(locale: string): number {
  try {
    const intl = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = intl.getWeekInfo?.() ?? intl.weekInfo;
    // weekInfo counts Monday as 1 and Sunday as 7.
    return info ? info.firstDay % 7 : 1;
  } catch {
    return 1;
  }
}

/** How many days `date` is after the start of its week. */
export function startOfWeekOffset(date: Date, firstDay: number): number {
  return (date.getUTCDay() - firstDay + 7) % 7;
}

/** The order of day, month and year in the locale's short numeric date. */
export function dateFieldOrder(locale: string): ('day' | 'month' | 'year')[] {
  const parts = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(new Date(Date.UTC(2020, 11, 31)));
  return parts
    .map((part) => part.type)
    .filter((type): type is 'day' | 'month' | 'year' => ['day', 'month', 'year'].includes(type));
}

/**
 * Parses typed text: ISO `yyyy-mm-dd`, or three numbers in the locale's short-date order with any
 * separators ("31/12/2020" in en-GB, "12/31/2020" in en-US, "31.12.2020" in de). Two-digit years
 * are read as 2000–2099. Anything else, or a day that does not exist, is null.
 */
export function parseDate(text: string, locale: string): Date | null {
  const iso = parseIsoDate(text.trim());
  if (iso) return iso;
  // Western digits only; other numbering systems are a known limitation.
  const numbers = text.match(/\d+/g);
  if (!numbers || numbers.length !== 3) return null;
  if (text.replace(/\d+/g, '').replace(/[\s./\-,]/g, '') !== '') return null;
  const values: Record<string, number> = {};
  dateFieldOrder(locale).forEach((field, i) => (values[field] = Number(numbers[i])));
  if (numbers[dateFieldOrder(locale).indexOf('year')].length <= 2) values.year += 2000;
  return plainDate(values.year, values.month, values.day);
}
