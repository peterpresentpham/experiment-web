import GameOverlay from 'src/components/games/GameOverlay';
import { useMessages } from 'src/i18n/client';
import { blocksMessages } from 'src/i18n/messages/blocks/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import {
  BOARD_WIDTH,
  boardCells,
  ghostPiece,
  HIDDEN_ROWS,
  VISIBLE_HEIGHT,
} from 'src/services/blocks/game.utils';
import { useBlocksStore } from 'src/states/blocks.state';
import BlockTile from './BlockTile';
import ClearedRows from './ClearedRows';

export default function BlocksBoard() {
  const text = useMessages(blocksMessages);
  const { actions } = useMessages(commonMessages);
  const { game, status, isNewBest, fn } = useBlocksStore();
  const { board, piece, lines, score } = game;

  return (
    <div className="relative w-full overflow-hidden rounded-lg border-2 bg-card select-none">
      <svg
        // The hidden rows lie above the view box.
        viewBox={`0 ${HIDDEN_ROWS} ${BOARD_WIDTH} ${VISIBLE_HEIGHT}`}
        className="block aspect-1/2 w-full"
        role="img"
        aria-label={text.board.label(lines, score)}
      >
        <defs>
          <pattern id="blocks-grid" width={1} height={1} patternUnits="userSpaceOnUse">
            <path d="M1 0V1H0" strokeWidth={0.03} className="fill-none stroke-border" />
          </pattern>
        </defs>
        <rect
          y={HIDDEN_ROWS}
          width={BOARD_WIDTH}
          height={VISIBLE_HEIGHT}
          fill="url(#blocks-grid)"
        />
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
        <ClearedRows />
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
        />
      )}
      {status === 'paused' && (
        <GameOverlay
          message={text.overlay.paused}
          action={text.actions.resume}
          onAction={fn.toggle}
        />
      )}
      {status === 'over' && (
        <GameOverlay
          tone="lose"
          message={text.status.over(score)}
          highlight={isNewBest ? text.status.newBest : undefined}
          action={actions.newGame}
          onAction={fn.toggle}
        />
      )}
    </div>
  );
}
