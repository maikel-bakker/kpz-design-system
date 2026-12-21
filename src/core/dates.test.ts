import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonths,
  dateFieldOrder,
  firstDayOfWeek,
  isoDate,
  parseDate,
  parseIsoDate,
  plainDate,
  startOfWeekOffset,
} from './dates';

const d = (iso: string): Date => parseIsoDate(iso)!;

describe('plainDate and ISO', () => {
  it('round-trips an ISO date at midnight UTC', () => {
    const date = d('2026-12-21');
    expect(date.toISOString()).toBe('2026-12-21T00:00:00.000Z');
    expect(isoDate(date)).toBe('2026-12-21');
  });

  it('rejects days that do not exist and malformed text', () => {
    expect(parseIsoDate('2026-02-29')).toBeNull();
    expect(parseIsoDate('2024-02-29')).not.toBeNull();
    expect(parseIsoDate('2026-13-01')).toBeNull();
    expect(parseIsoDate('2026-1-01')).toBeNull();
    expect(parseIsoDate('')).toBeNull();
    expect(plainDate(0, 1, 1)).toBeNull();
  });

  it('keeps years below 100 as written', () => {
    expect(isoDate(plainDate(45, 3, 1)!)).toBe('0045-03-01');
  });
});

describe('arithmetic', () => {
  it('adds days across months and years', () => {
    expect(isoDate(addDays(d('2026-12-31'), 1))).toBe('2027-01-01');
    expect(isoDate(addDays(d('2026-03-01'), -1))).toBe('2026-02-28');
  });

  it('adds months, clamping to the last day of a shorter month', () => {
    expect(isoDate(addMonths(d('2026-01-31'), 1))).toBe('2026-02-28');
    expect(isoDate(addMonths(d('2024-01-31'), 1))).toBe('2024-02-29');
    expect(isoDate(addMonths(d('2026-12-13'), 1))).toBe('2027-01-13');
    expect(isoDate(addMonths(d('2027-01-13'), -12))).toBe('2026-01-13');
  });

  it('counts days from the start of the week', () => {
    // 2026-12-21 is a Monday.
    expect(startOfWeekOffset(d('2026-12-21'), 1)).toBe(0);
    expect(startOfWeekOffset(d('2026-12-21'), 0)).toBe(1);
    expect(startOfWeekOffset(d('2026-12-20'), 1)).toBe(6);
  });
});

describe('locale', () => {
  it('reads the first day of the week, Monday when unknown', () => {
    expect(firstDayOfWeek('en-GB')).toBe(1);
    expect(firstDayOfWeek('de-DE')).toBe(1);
    expect(firstDayOfWeek('not a locale')).toBe(1);
  });

  it('reads the order of day, month and year', () => {
    expect(dateFieldOrder('en-GB')).toEqual(['day', 'month', 'year']);
    expect(dateFieldOrder('en-US')).toEqual(['month', 'day', 'year']);
    expect(dateFieldOrder('ja-JP')).toEqual(['year', 'month', 'day']);
  });
});

describe('parseDate', () => {
  it('accepts ISO in any locale', () => {
    expect(isoDate(parseDate('2026-12-05', 'en-US')!)).toBe('2026-12-05');
  });

  it('reads numbers in the locale’s order, with any separator', () => {
    expect(isoDate(parseDate('5/12/2026', 'en-GB')!)).toBe('2026-12-05');
    expect(isoDate(parseDate('12/5/2026', 'en-US')!)).toBe('2026-12-05');
    expect(isoDate(parseDate('05.12.2026', 'de-DE')!)).toBe('2026-12-05');
    expect(isoDate(parseDate('2026/12/05', 'ja-JP')!)).toBe('2026-12-05');
    expect(isoDate(parseDate(' 5 - 12 - 2026 ', 'en-GB')!)).toBe('2026-12-05');
  });

  it('reads two-digit years as 2000–2099', () => {
    expect(isoDate(parseDate('5/12/26', 'en-GB')!)).toBe('2026-12-05');
  });

  it('rejects other text and days that do not exist', () => {
    expect(parseDate('31/02/2026', 'en-GB')).toBeNull();
    expect(parseDate('next tuesday', 'en-GB')).toBeNull();
    expect(parseDate('5/12', 'en-GB')).toBeNull();
    expect(parseDate('5/12/2026 noon', 'en-GB')).toBeNull();
  });
});
