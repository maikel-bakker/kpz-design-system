import { describe, expect, it } from 'vitest';
import { moveCalendarDate } from './calendar';
import { isoDate, parseIsoDate } from './dates';

const d = (value: string): Date => parseIsoDate(value)!;
const moved = (
  value: string,
  key: string,
  firstDay = 1,
  direction: 'ltr' | 'rtl' = 'ltr',
  shiftKey = false,
): string | null => {
  const result = moveCalendarDate(d(value), key, firstDay, direction, shiftKey);
  return result ? isoDate(result) : null;
};

describe('moveCalendarDate', () => {
  it('moves inline arrows in the document direction', () => {
    expect(moved('2026-12-21', 'ArrowRight')).toBe('2026-12-22');
    expect(moved('2026-12-21', 'ArrowRight', 1, 'rtl')).toBe('2026-12-20');
    expect(moved('2026-12-21', 'ArrowLeft', 1, 'rtl')).toBe('2026-12-22');
  });

  it('moves to the first and last day of the configured week', () => {
    expect(moved('2026-12-23', 'Home')).toBe('2026-12-21');
    expect(moved('2026-12-23', 'End')).toBe('2026-12-27');
    expect(moved('2026-12-23', 'Home', 0)).toBe('2026-12-20');
  });

  it('moves by a week without changing the weekday', () => {
    expect(moved('2026-12-23', 'ArrowDown')).toBe('2026-12-30');
    expect(moved('2026-12-23', 'ArrowUp')).toBe('2026-12-16');
  });

  it('moves by month and year, including year boundaries', () => {
    expect(moved('2026-01-31', 'PageUp')).toBe('2025-12-31');
    expect(moved('2026-12-31', 'PageDown')).toBe('2027-01-31');
    expect(moved('2026-12-31', 'PageDown', 1, 'ltr', true)).toBe('2027-12-31');
    expect(moved('2026-01-01', 'PageUp', 1, 'ltr', true)).toBe('2025-01-01');
  });

  it('returns null for keys that do not move or choose a day', () => {
    expect(moved('2026-12-23', 'Enter')).toBeNull();
    expect(moved('2026-12-23', 'Tab')).toBeNull();
  });
});
