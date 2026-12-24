import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import IconButton from 'src/components/buttons/IconButton';
import { useLocale, useMessages } from 'src/i18n/client';
import { sudokuMessages } from 'src/i18n/messages/sudoku/client';
import { cn } from 'src/lib/utils';
import { monthCalendar } from 'src/services/sudoku/calendar.utils';
import { formatClock } from 'src/services';
import { dailyKey } from 'src/services/sudoku/game.utils';
import { dailyResultKey, useSudokuStore } from 'src/states/sudoku.state';
import { TSudokuDifficulty } from 'src/types/sudoku.type';

type TProps = {
  difficulty: TSudokuDifficulty;
  onPick: (dailyDate: string) => void;
};

/** The daily puzzles of a month at one difficulty: solved days are marked, any past day opens. */
export default function SudokuCalendar({ difficulty, onPick }: TProps) {
  const locale = useLocale();
  const { stats: text } = useMessages(sudokuMessages);
  const dailyResults = useSudokuStore((state) => state.dailyResults);
  const [today] = useState(() => new Date());
  const [offset, setOffset] = useState(0);
  const first = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const { blanks, days } = monthCalendar(first.getFullYear(), first.getMonth(), today);
  const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(first);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <IconButton aria-label={text.previousMonth} onClick={() => setOffset(offset - 1)}>
          <ChevronLeft size={20} />
        </IconButton>
        <p className="text-sm font-semibold" aria-live="polite">
          {title}
        </p>
        <IconButton
          aria-label={text.nextMonth}
          disabled={offset >= 0}
          onClick={() => setOffset(offset + 1)}
        >
          <ChevronRight size={20} />
        </IconButton>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: blanks }, (_, index) => (
          <span key={`blank-${index}`} />
        ))}
        {days.map(({ key, day, isFuture }) => {
          const time = dailyResults[dailyResultKey(key, difficulty)];
          return (
            <button
              key={key}
              type="button"
              disabled={isFuture}
              aria-label={text.day(key, time === undefined ? null : formatClock(time))}
              onClick={() => onPick(key)}
              className={cn(
                'flex h-10 cursor-pointer items-center justify-center rounded-md text-sm tabular-nums transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40',
                key === dailyKey(today) && 'border border-primary font-semibold',
                time !== undefined && 'bg-success/20 font-semibold text-success hover:bg-success/30'
              )}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
