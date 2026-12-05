import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, LucideIcon } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { snakeMessages } from 'src/i18n/messages/snake/client';
import { cn } from 'src/lib/utils';
import { useSnakeStore } from 'src/states/snake.state';
import { TSnakeDirection } from 'src/types/snake.type';

const PAD: Array<{ direction: TSnakeDirection; icon: LucideIcon; position: string }> = [
  { direction: 'up', icon: ArrowUp, position: 'col-start-2' },
  { direction: 'left', icon: ArrowLeft, position: 'col-start-1 row-start-2' },
  { direction: 'down', icon: ArrowDown, position: 'col-start-2 row-start-2' },
  { direction: 'right', icon: ArrowRight, position: 'col-start-3 row-start-2' },
];

/** On-screen steering, shown on touch devices. */
export default function SnakeDPad() {
  const text = useMessages(snakeMessages);
  const turn = useSnakeStore((state) => state.fn.turn);

  return (
    <div
      role="group"
      aria-label={text.pad.label}
      className="mx-auto hidden touch-manipulation grid-cols-3 gap-2 pointer-coarse:grid"
    >
      {PAD.map(({ direction, icon: Icon, position }) => (
        <Button
          key={direction}
          variant="outline"
          size="icon"
          isSound={false}
          aria-label={text.pad[direction]}
          className={cn('size-12', position)}
          // Steering on press avoids waiting for the release; the click covers keyboard users, and
          // the repeated turn is ignored by the game.
          onPointerDown={() => turn(direction)}
          onClick={() => turn(direction)}
        >
          <Icon />
        </Button>
      ))}
    </div>
  );
}
