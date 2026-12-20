import { isMovedBy, movePath, solvedCube, Vec } from 'src/lib/cube/cube';
import { BODY_COLOR, STICKER_COLORS } from 'src/lib/cube/render';
import ArrowPath from './ArrowPath';

export type TViewFace = 'front' | 'back' | 'right' | 'left' | 'top';
export type TFinger = 'thumb' | 'index' | 'middle' | 'ring';
export type THand = 'left' | 'right';

/** One finger in a flat picture of a face. */
export type TFingerPose = {
  hand: THand;
  finger: TFinger;
  /** Spot the fingertip touches, in cubie units (the cube surface is at ±1.5). */
  at: Vec;
  /** Side of the picture the finger reaches in from. */
  from: 'left' | 'right' | 'top' | 'bottom';
  /** Draws an arrow showing which way this finger pushes during the move. */
  push?: boolean;
  /** Moves together with the pushing fingers, without an arrow of its own. */
  moves?: boolean;
};

export const HAND_COLOR: Record<THand, string> = { right: '#2563eb', left: '#c026d3' };

/** Screen-right and screen-up directions when looking straight at each face. */
const FRAMES: Record<TViewFace, { face: Vec; right: Vec; up: Vec }> = {
  front: { face: [0, 0, 1], right: [1, 0, 0], up: [0, 1, 0] },
  back: { face: [0, 0, -1], right: [-1, 0, 0], up: [0, 1, 0] },
  right: { face: [1, 0, 0], right: [0, 0, -1], up: [0, 1, 0] },
  left: { face: [-1, 0, 0], right: [0, 0, 1], up: [0, 1, 0] },
  top: { face: [0, 1, 0], right: [1, 0, 0], up: [0, 0, -1] },
};

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const HALF_WIDTH = 4.3;
const HALF_HEIGHT = 3.1;

type TProps = {
  view: TViewFace;
  fingers: Array<TFingerPose>;
  fingerNames: Record<TFinger, string>;
  /** Move being done: its layer stays bright and pushing fingers get an arrow. */
  move?: string;
  title: string;
  width?: number;
};

/** A face seen head-on, with the fingers drawn reaching around it. */
export default function HandView({ view, fingers, fingerNames, move, title, width = 220 }: TProps) {
  const { face, right, up } = FRAMES[view];
  const project = (p: Vec): [number, number] => [dot(p, right), -dot(p, up)];
  const stickers = solvedCube().filter((s) => dot(s.normal, face) === 1);

  return (
    <svg
      viewBox={`${-HALF_WIDTH} ${-HALF_HEIGHT} ${HALF_WIDTH * 2} ${HALF_HEIGHT * 2}`}
      width={width}
      height={(width * HALF_HEIGHT) / HALF_WIDTH}
      className="max-w-full shrink-0"
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <rect x={-1.55} y={-1.55} width={3.1} height={3.1} rx={0.12} fill={BODY_COLOR} />
      {stickers.map((s) => {
        const [x, y] = project(s.pos);
        return (
          <rect
            key={s.pos.join()}
            x={x - 0.43}
            y={y - 0.43}
            width={0.86}
            height={0.86}
            rx={0.08}
            fill={STICKER_COLORS[s.color]}
            opacity={move && !isMovedBy(move, s.pos) ? 0.3 : 1}
          />
        );
      })}
      {fingers.map((pose) => {
        const [x, y] = project(pose.at);
        const end: [number, number] = {
          left: [-HALF_WIDTH + 0.5, y] as [number, number],
          right: [HALF_WIDTH - 0.5, y] as [number, number],
          top: [x, -HALF_HEIGHT + 0.45] as [number, number],
          bottom: [x, HALF_HEIGHT - 0.45] as [number, number],
        }[pose.from];
        const resting = move !== undefined && !pose.push && !pose.moves;
        // The name sits near the far end, clear of the face.
        const label = [x + (end[0] - x) * 0.72, y + (end[1] - y) * 0.72];
        // Names read along the finger, so long ones fit the upright fingers too.
        const upright = pose.from === 'top' || pose.from === 'bottom';
        return (
          <g key={`${pose.hand}-${pose.finger}`} opacity={resting ? 0.55 : 1}>
            <line
              x1={x}
              y1={y}
              x2={end[0]}
              y2={end[1]}
              stroke={HAND_COLOR[pose.hand]}
              strokeWidth={pose.finger === 'thumb' ? 0.82 : 0.7}
              strokeLinecap="round"
              opacity={0.92}
            />
            <circle cx={x} cy={y} r={0.17} fill="#fff" />
            <text
              x={label[0]}
              y={label[1]}
              transform={upright ? `rotate(-90 ${label[0]} ${label[1]})` : undefined}
              fill="#fff"
              fontSize={0.4}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {fingerNames[pose.finger]}
            </text>
          </g>
        );
      })}
      {move &&
        fingers
          .filter((pose) => pose.push)
          .map((pose) => (
            <ArrowPath
              key={`${pose.hand}-${pose.finger}`}
              points={movePath(move, pose.at, 42).map(project)}
            />
          ))}
    </svg>
  );
}
