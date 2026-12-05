import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { blocksMessages } from 'src/i18n/messages/blocks/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { cn } from 'src/lib/utils';
import {
  BOARD_WIDTH,
  boardCells,
  ghostPiece,
  HIDDEN_ROWS,
  VISIBLE_HEIGHT,
} from 'src/services/blocks/game.utils';
import { useBlocksStore } from 'src/states/blocks.state';
import BlockTile from './BlockTile';

export default function BlocksBoard() {
  const text = useMessages(blocksMessages);
  const { actions } = useMessages(commonMessages);
  const { game, status, fn } = useBlocksStore();
  const { board, piece, lines, score } = game;

  const overlay = {
    ready: { message: text.overlay.ready, action: text.actions.start },
    paused: { message: text.overlay.paused, action: text.actions.resume },
    over: { message: text.overlay.over, action: actions.newGame },
    playing: null,
  }[status];

  return (
    <div className="relative w-full overflow-hidden rounded-lg border-2 bg-card select-none">
      <svg
        // The hidden rows lie above the view box.
        viewBox={`0 ${HIDDEN_ROWS} ${BOARD_WIDTH} ${VISIBLE_HEIGHT}`}
        className="block aspect-1/2 w-full"
        role="img"
        aria-label={text.board.label(lines, score)}
      >
        {board.map((kind, index) =>
          kind ? (
            <BlockTile
              key={index}
              testId="blocks-locked"
              kind={kind}
              x={index % BOARD_WIDTH}
              y={Math.floor(index / BOARD_WIDTH)}
            />
          ) : null
        )}
        {status !== 'over' &&
          boardCells(ghostPiece(board, piece)).map(({ x, y }) => (
            <BlockTile key={`ghost:${x}:${y}`} kind={piece.kind} x={x} y={y} isGhost />
          ))}
        {status !== 'over' &&
          boardCells(piece).map(({ x, y }) => (
            <BlockTile
              key={`piece:${x}:${y}`}
              testId="blocks-piece"
              kind={piece.kind}
              x={x}
              y={y}
            />
          ))}
      </svg>
      {overlay && (
        <div
          className={cn(
            'absolute inset-0 flex flex-col items-center justify-center gap-3 p-3 text-center',
            status !== 'ready' && 'bg-background/70'
          )}
        >
          <p className="text-sm font-medium">{overlay.message}</p>
          <Button onClick={fn.toggle}>{overlay.action}</Button>
        </div>
      )}
    </div>
  );
}
