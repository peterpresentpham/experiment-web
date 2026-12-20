import { applyAlg, isMovedBy, movePath, solvedCube, Vec } from 'src/lib/cube/cube';
import ArrowPath from './ArrowPath';
import CubeIso, { projectPoint } from './CubeIso';

/** A spot of each turning layer that stays visible in the isometric view while it moves. */
const ARROW_START: Record<string, Vec> = {
  R: [1, -0.9, 1.55],
  "R'": [1, 0.9, 1.55],
  U: [0.9, 1, 1.55],
  "U'": [-0.9, 1, 1.55],
  F: [-0.8, 0.8, 1.55],
  "F'": [0.8, 0.8, 1.55],
  D: [-0.9, -1, 1.55],
  "D'": [0.9, -1, 1.55],
  L: [-1, 1.55, -0.8],
  "L'": [-1, 0.9, 1.55],
};

type TProps = {
  move: string;
  /** Moves done before this picture, e.g. the earlier moves of a trigger. */
  setup?: string;
  size?: number;
  title: string;
};

/** The cube just before `move`: the layer about to turn is bright, an arrow shows which way. */
export default function TurnCube({ move, setup = '', size = 110, title }: TProps) {
  const base = move.replace('2', '');
  const start = ARROW_START[base];
  return (
    <CubeIso
      state={applyAlg(solvedCube(), setup)}
      size={size}
      title={title}
      dim={(s) => !isMovedBy(base, s.pos)}
      overlay={
        start && <ArrowPath points={movePath(move, start, 75).map(projectPoint)} width={0.2} />
      }
    />
  );
}
