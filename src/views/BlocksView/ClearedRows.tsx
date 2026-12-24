import { useEffect, useState } from 'react';
import { BOARD_WIDTH, fullRowsAfterLock } from 'src/services/blocks/game.utils';
import { useBlocksStore } from 'src/states/blocks.state';

type TFlash = { id: number; rows: number[] };

const FLASH_MS = 300;

/** A flash over the rows that were just cleared; the rows themselves are already gone. */
export default function ClearedRows() {
  const [flash, setFlash] = useState<TFlash | null>(null);

  useEffect(
    () =>
      useBlocksStore.subscribe(({ game }, { game: before }) => {
        if (game.lines > before.lines)
          setFlash({ id: game.lines, rows: fullRowsAfterLock(before.board, before.piece) });
      }),
    []
  );
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(null), FLASH_MS);
    return () => clearTimeout(timer);
  }, [flash]);

  return flash?.rows.map((y) => (
    <rect
      key={`${flash.id}:${y}`}
      data-testid="blocks-cleared"
      x={0}
      y={y}
      width={BOARD_WIDTH}
      height={1}
      className="animate-out fill-primary duration-300 fill-mode-forwards fade-out"
    />
  ));
}
