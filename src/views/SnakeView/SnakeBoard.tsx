import { HTMLAttributes } from 'react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { snakeMessages } from 'src/i18n/messages/snake/client';
import { cn } from 'src/lib/utils';
import { useSnakeStore } from 'src/states/snake.state';

type TProps = {
  swipeHandlers?: HTMLAttributes<HTMLDivElement>;
};

export default function SnakeBoard({ swipeHandlers }: TProps) {
  const text = useMessages(snakeMessages);
  const { actions } = useMessages(commonMessages);
  const { game, status, wallMode, fn } = useSnakeStore();
  const { size, snake, food, score } = game;

  const overlay = {
    ready: { message: text.overlay.ready, action: text.actions.start },
    paused: { message: text.overlay.paused, action: text.actions.resume },
    over: { message: text.overlay.over, action: actions.newGame },
    won: { message: text.overlay.won, action: actions.newGame },
    playing: null,
  }[status];

  return (
    <div
      {...swipeHandlers}
      className={cn(
        'relative aspect-square w-full touch-none overflow-hidden rounded-xl border-2 bg-card select-none',
        // A dashed edge tells that the walls can be crossed.
        wallMode === 'wrap' && 'border-dashed'
      )}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="size-full"
        role="img"
        aria-label={text.board.label(snake.length, score)}
      >
        {food && (
          <circle
            data-testid="snake-food"
            cx={food.x + 0.5}
            cy={food.y + 0.5}
            r={0.4}
            className="fill-destructive"
          />
        )}
        {snake.map(({ x, y }, index) => (
          <rect
            key={`${x}:${y}`}
            data-testid="snake-segment"
            x={x + 0.05}
            y={y + 0.05}
            width={0.9}
            height={0.9}
            rx={index === 0 ? 0.35 : 0.2}
            className={index === 0 ? 'fill-primary' : 'fill-success'}
          />
        ))}
      </svg>
      {overlay && (
        <div
          className={cn(
            'absolute inset-0 flex flex-col items-center gap-3 p-4 text-center',
            // A fresh board stays clear around the snake; otherwise the board is dimmed.
            status === 'ready' ? 'justify-end pb-8' : 'justify-center bg-background/70'
          )}
        >
          <p className="font-medium">{overlay.message}</p>
          <Button onClick={fn.toggle}>{overlay.action}</Button>
        </div>
      )}
    </div>
  );
}
