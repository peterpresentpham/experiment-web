import GameInstructionDialog from 'src/components/AppDialog/GameInstructionDialog';
import GameToolbar from 'src/components/games/GameToolbar';
import { Badge } from 'src/components/shadcn/badge';
import { DIALOG_KEY } from 'src/configs/constance';
import { useMessages } from 'src/i18n/client';
import { sudokuMessages } from 'src/i18n/messages/sudoku/client';
import { formatClock } from 'src/services';
import { TSudokuMode, useSudokuStore } from 'src/states/sudoku.state';
import { TSudokuDifficulty } from 'src/types/sudoku.type';
import SudokuNewGame from './SudokuNewGame';
import SudokuStatsDialog from './SudokuStatsDialog';

type TProps = {
  isGenerating: boolean;
  onStart: (mode: TSudokuMode, difficulty: TSudokuDifficulty, dailyDate?: string) => void;
};

export default function SudokuHeader({ isGenerating, onStart }: TProps) {
  const text = useMessages(sudokuMessages);
  const { difficulty, mode, dailyDate, elapsed, mistakes, hintsUsed, checkMistakes } =
    useSudokuStore();

  return (
    <GameToolbar
      title={text.title}
      stats={
        <>
          <Badge variant="secondary" role="timer" className="text-sm tabular-nums">
            {formatClock(elapsed)}
          </Badge>
          <Badge variant="outline">
            {mode === 'daily' && dailyDate
              ? `${text.difficulty[difficulty]} · ${text.status.dailyLabel(dailyDate)}`
              : `${text.difficulty[difficulty]} · ${text.modes[mode]}`}
          </Badge>
          {checkMistakes && (
            <Badge variant={mistakes > 0 ? 'warning' : 'outline'}>
              {text.status.mistakes(mistakes)}
            </Badge>
          )}
          {hintsUsed > 0 && <Badge variant="outline">{text.status.hints(hintsUsed)}</Badge>}
        </>
      }
      tools={
        <>
          <SudokuStatsDialog onStartDaily={(level, date) => onStart('daily', level, date)} />
          <GameInstructionDialog
            dialogKey={DIALOG_KEY.sudokuInstructionDialog}
            instruction={text.instruction}
          />
        </>
      }
      actions={<SudokuNewGame isGenerating={isGenerating} onStart={onStart} />}
    />
  );
}
