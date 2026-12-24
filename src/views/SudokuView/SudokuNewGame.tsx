import { CalendarDays, ChevronDown, Shuffle } from 'lucide-react';
import { useState } from 'react';
import OptionGroup from 'src/components/input/OptionGroup';
import { Button } from 'src/components/shadcn/button';
import { Popover, PopoverContent, PopoverTrigger } from 'src/components/shadcn/popover';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { sudokuMessages } from 'src/i18n/messages/sudoku/client';
import { TSudokuMode, useSudokuStore } from 'src/states/sudoku.state';
import { TSound } from 'src/types/global';
import { SUDOKU_DIFFICULTIES, TSudokuDifficulty } from 'src/types/sudoku.type';

type TProps = {
  isGenerating: boolean;
  onStart: (mode: TSudokuMode, difficulty: TSudokuDifficulty) => void;
};

/** Everything about the next game in one place, away from the game being played. */
export default function SudokuNewGame({ isGenerating, onStart }: TProps) {
  const text = useMessages(sudokuMessages);
  const { actions } = useMessages(commonMessages);
  const difficulty = useSudokuStore((state) => state.difficulty);
  const [isOpen, setIsOpen] = useState(false);
  const [target, setTarget] = useState<TSudokuDifficulty>(difficulty);

  function start(mode: TSudokuMode) {
    onStart(mode, target);
    setIsOpen(false);
  }

  return (
    <Popover
      open={isOpen}
      onOpenChange={(open) => {
        if (open) setTarget(difficulty);
        setIsOpen(open);
      }}
    >
      <PopoverTrigger asChild>
        <Button size="sm" isLoading={isGenerating} loadingText={text.status.generating}>
          {actions.newGame}
          <ChevronDown aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex flex-col gap-3">
        <p className="text-sm font-semibold">{text.newGame.difficulty}</p>
        <OptionGroup
          label={text.newGame.difficulty}
          options={SUDOKU_DIFFICULTIES.map((value) => ({ value, label: text.difficulty[value] }))}
          value={target}
          onChange={setTarget}
        />
        <Button sound={TSound.SHUFFLE} onClick={() => start('random')}>
          <Shuffle aria-hidden />
          {text.newGame.random}
        </Button>
        <Button variant="outline" onClick={() => start('daily')}>
          <CalendarDays aria-hidden />
          {text.actions.daily}
        </Button>
      </PopoverContent>
    </Popover>
  );
}
