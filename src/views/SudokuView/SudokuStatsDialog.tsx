import { ChartNoAxesColumn } from 'lucide-react';
import { useState } from 'react';
import IconDialogTrigger from 'src/components/AppDialog/components/IconDialogTrigger';
import OptionGroup from 'src/components/input/OptionGroup';
import { Dialog, DialogContent, DialogHeader } from 'src/components/shadcn/dialog';
import { DIALOG_KEY } from 'src/configs/constance';
import { useMessages } from 'src/i18n/client';
import { sudokuMessages } from 'src/i18n/messages/sudoku/client';
import { formatClock } from 'src/services';
import { useDialogStore } from 'src/states/dialog.state';
import { useSudokuStore } from 'src/states/sudoku.state';
import { SUDOKU_DIFFICULTIES, TSudokuDifficulty } from 'src/types/sudoku.type';
import SudokuCalendar from './SudokuCalendar';

type TProps = {
  onStartDaily: (difficulty: TSudokuDifficulty, dailyDate: string) => void;
};

export default function SudokuStatsDialog({ onStartDaily }: TProps) {
  const text = useMessages(sudokuMessages);
  const { dialog, setDialog } = useDialogStore();
  const stats = useSudokuStore((state) => state.stats);
  const [difficulty, setDifficulty] = useState<TSudokuDifficulty>(
    useSudokuStore.getState().difficulty
  );
  const { wins = 0, best } = stats[difficulty] ?? {};

  return (
    <Dialog
      open={!!dialog[DIALOG_KEY.sudokuStatsDialog]}
      onOpenChange={(open) => setDialog(DIALOG_KEY.sudokuStatsDialog, open)}
    >
      <IconDialogTrigger label={text.stats.title} icon={ChartNoAxesColumn} />
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>{text.stats.title}</DialogHeader>
        <OptionGroup
          label={text.newGame.difficulty}
          options={SUDOKU_DIFFICULTIES.map((value) => ({ value, label: text.difficulty[value] }))}
          value={difficulty}
          onChange={setDifficulty}
        />
        <dl className="grid grid-cols-2 gap-2">
          {[
            { label: text.stats.wins, value: wins },
            { label: text.stats.best, value: best === undefined ? '—' : formatClock(best) },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse rounded-lg bg-secondary p-3">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <div>
          <p className="text-sm font-semibold">{text.stats.daily}</p>
          <p className="text-xs text-muted-foreground">{text.stats.dailyHint}</p>
        </div>
        <SudokuCalendar
          difficulty={difficulty}
          onPick={(dailyDate) => {
            setDialog(DIALOG_KEY.sudokuStatsDialog, false);
            onStartDaily(difficulty, dailyDate);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
