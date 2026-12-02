import { useId } from 'react';
import { applyAlg, solvedCube } from 'src/lib/cube/cube';
import { fingerMarkGeometry, TFinger, TFingerMark } from 'src/lib/cube/render';
import CubeIso, { projectPoint } from './CubeIso';

type TProps = {
  marks: Array<TFingerMark>;
  /** Moves done before this picture, e.g. the earlier moves of a trigger. */
  setup?: string;
  /** Whole-cube rotation that only changes the camera, e.g. `y'` to see the left face. */
  view?: string;
  size?: number;
  title?: string;
};

/** Piano-style finger numbers; W is the wrist (the whole hand turns). */
export const FINGER_LABEL: Record<TFinger, string> = {
  thumb: '1',
  index: '2',
  middle: '3',
  ring: '4',
  wrist: 'W',
};

export const HAND_COLOR = { right: '#2563eb', left: '#c026d3' } as const;

/** Solved cube with finger marks and, for each move, an arrow showing which way that spot goes. */
export default function FingerDiagram({ marks, setup = '', view = '', size = 130, title }: TProps) {
  const markerId = useId();
  const state = applyAlg(applyAlg(solvedCube(), setup), view);

  const overlay = (
    <g>
      <defs>
        {(['right', 'left'] as const).map((hand) => (
          <marker
            key={hand}
            id={`${markerId}-${hand}`}
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="4"
            markerHeight="4"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L10,5 L0,10 z" fill={HAND_COLOR[hand]} />
          </marker>
        ))}
      </defs>
      {marks.map((mark, i) => {
        const { center, tip } = fingerMarkGeometry(mark, view);
        const [cx, cy] = projectPoint(center);
        const color = HAND_COLOR[mark.hand];
        return (
          <g key={i}>
            {tip && (
              <line
                x1={cx}
                y1={cy}
                x2={projectPoint(tip)[0]}
                y2={projectPoint(tip)[1]}
                stroke={color}
                strokeWidth={0.1}
                strokeLinecap="round"
                markerEnd={`url(#${markerId}-${mark.hand})`}
              />
            )}
            <circle cx={cx} cy={cy} r={0.3} fill={color} stroke="#fff" strokeWidth={0.05} />
            <text
              x={cx}
              y={cy}
              fill="#fff"
              fontSize={0.36}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {FINGER_LABEL[mark.finger]}
            </text>
          </g>
        );
      })}
    </g>
  );

  return <CubeIso state={state} size={size} title={title} overlay={overlay} />;
}
