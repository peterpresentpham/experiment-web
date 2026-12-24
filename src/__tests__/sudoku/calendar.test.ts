import { monthCalendar } from 'src/services/sudoku/calendar.utils';
import { describe, expect, it } from 'vitest';

describe('monthCalendar', () => {
  it('starts weeks on Monday and marks the days to come', () => {
    // 1 December 2026 is a Tuesday.
    const { blanks, days } = monthCalendar(2026, 11, new Date(2026, 11, 24));
    expect(blanks).toBe(1);
    expect(days).toHaveLength(31);
    expect(days[23]).toEqual({ key: '2026-12-24', day: 24, isFuture: false });
    expect(days[24].isFuture).toBe(true);
  });

  it('knows leap years', () => {
    expect(monthCalendar(2028, 1).days).toHaveLength(29);
  });
});
