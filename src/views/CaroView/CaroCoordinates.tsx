import { columnName } from 'src/services/caro-replay.utils';

/** Room for the coordinates around the board, in px. */
export const COORDINATES_SIZE = 20;

type TProps = { boardSize: number; cellSize: number };

/** Column letters above the board and row numbers beside it, the way the caro guide names cells. */
export default function CaroCoordinates({ boardSize, cellSize }: TProps) {
  const lines = Array.from({ length: boardSize }, (_, index) => index);
  // Cells are 1 px apart, after a 1 px border.
  const start = (index: number) => COORDINATES_SIZE + 1 + index * (cellSize + 1);

  return (
    <div aria-hidden className="text-[11px] leading-none text-muted-foreground select-none">
      {lines.map((index) => (
        <span
          key={`column-${index}`}
          style={{ left: start(index), width: cellSize, height: COORDINATES_SIZE }}
          className="absolute top-0 flex items-center justify-center"
        >
          {columnName(index)}
        </span>
      ))}
      {lines.map((index) => (
        <span
          key={`row-${index}`}
          style={{ top: start(index), height: cellSize, width: COORDINATES_SIZE }}
          className="absolute left-0 flex items-center justify-center tabular-nums"
        >
          {index + 1}
        </span>
      ))}
    </div>
  );
}
