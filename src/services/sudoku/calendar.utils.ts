import { dailyKey } from './game.utils';

export type TCalendarDay = { key: string; day: number; isFuture: boolean };

/** A month to lay out in weeks starting on Monday: `blanks` empty cells, then its days. */
export function monthCalendar(year: number, month: number, today: Date = new Date()) {
  const blanks = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const todayKey = dailyKey(today);
  const days: TCalendarDay[] = Array.from({ length: count }, (_, index) => {
    const key = dailyKey(new Date(year, month, index + 1));
    // Keys are zero-padded, so they sort as dates.
    return { key, day: index + 1, isFuture: key > todayKey };
  });
  return { blanks, days };
}
