import { HTMLAttributes } from 'react';
import GameOverlay from 'src/components/games/GameOverlay';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { snakeMessages } from 'src/i18n/messages/snake/client';
import { cn } from 'src/lib/utils';
import { useSnakeStore } from 'src/states/snake.state';
import SnakeBody from './SnakeBody';
import SnakeOptions from './SnakeOptions';

type TProps = {
  swipeHandlers?: HTMLAttributes<HTMLDivElement>;
};

export default function SnakeBoard({ swipeHandlers }: TProps) {
  const text = useMessages(snakeMessages);
  const { actions } = useMessages(commonMessages);
  const { game, status, wallMode, isNewBest, fn } = useSnakeStore();
  const { size, snake, food, score } = game;
  const isFinished = status === 'over' || status === 'won';

  return (
    <div
      {...swipeHandlers}
      className={cn(
        'relative aspect-square w-full touch-none overflow-hidden rounded-xl border-2 bg-card select-none',
        // A dashed edge tells that the walls can be crossed.
        wallMode === 'wrap' && 'border-dashed border-primary/50'
      )}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="size-full"
        role="img"
        aria-label={text.board.label(snake.length, score)}
      >
        <defs>
          <pattern id="snake-grid" width={2} height={2} patternUnits="userSpaceOnUse">
            <path d="M0 0h1v1h-1zM1 1h1v1h-1z" className="fill-muted" />
          </pattern>
        </defs>
        <rect width={size} height={size} fill="url(#snake-grid)" />
        {food && (
          <g data-testid="snake-food">
            <circle cx={food.x + 0.5} cy={food.y + 0.54} r={0.36} className="fill-destructive" />
            <path
              d={`M${food.x + 0.5} ${food.y + 0.24}q.04 -.18 .22 -.2`}
              strokeWidth={0.1}
              strokeLinecap="round"
              className="fill-none stroke-success"
            />
          </g>
        )}
        <SnakeBody />
      </svg>
      {status === 'ready' && (
        <GameOverlay
          message={
            <>
              <span className="pointer-coarse:hidden">{text.overlay.ready}</span>
              <span className="hidden pointer-coarse:inline">{text.overlay.readyTouch}</span>
            </>
          }
          action={text.actions.start}
          onAction={fn.toggle}
        >
          <SnakeOptions />
        </GameOverlay>
      )}
      {status === 'paused' && (
        <GameOverlay
          message={text.overlay.paused}
          action={text.actions.resume}
          onAction={fn.toggle}
        />
      )}
      {isFinished && (
        <GameOverlay
          tone={status === 'won' ? 'win' : 'lose'}
          message={status === 'won' ? text.status.won(score) : text.status.over(score)}
          highlight={isNewBest ? text.status.newBest : undefined}
          action={actions.newGame}
          onAction={fn.toggle}
        />
      )}
    </div>
  );
}
