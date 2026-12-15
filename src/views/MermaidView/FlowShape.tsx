import { TFlowShape } from 'src/types/mermaid.type';

function outline(shape: TFlowShape, w: number, h: number) {
  const slant = Math.min(16, w / 5);
  const polygon = (...points: number[][]) =>
    `M${points.map((point) => point.join(' ')).join('L')}Z`;
  const box = (radius: number) => <rect x="1" y="1" width={w - 2} height={h - 2} rx={radius} />;

  switch (shape) {
    case 'rect':
      return box(3);
    case 'round':
      return box(12);
    case 'stadium':
      return box(h / 2);
    case 'subroutine':
      return (
        <>
          {box(3)}
          <path d={`M9 1V${h - 1}M${w - 9} 1V${h - 1}`} />
        </>
      );
    case 'circle':
    case 'doublecircle':
      return (
        <>
          <ellipse cx={w / 2} cy={h / 2} rx={w / 2 - 1} ry={h / 2 - 1} />
          {shape === 'doublecircle' && (
            <ellipse cx={w / 2} cy={h / 2} rx={w / 2 - 6} ry={h / 2 - 6} />
          )}
        </>
      );
    case 'cylinder':
      return (
        <>
          <path
            d={`M1 10C1 -2 ${w - 1} -2 ${w - 1} 10V${h - 10}C${w - 1} ${h + 2} 1 ${h + 2} 1 ${h - 10}Z`}
          />
          <path d={`M1 10C1 22 ${w - 1} 22 ${w - 1} 10`} fill="none" />
        </>
      );
    case 'diamond':
      return <path d={polygon([w / 2, 1], [w - 1, h / 2], [w / 2, h - 1], [1, h / 2])} />;
    case 'hexagon':
      return (
        <path
          d={polygon(
            [slant, 1],
            [w - slant, 1],
            [w - 1, h / 2],
            [w - slant, h - 1],
            [slant, h - 1],
            [1, h / 2]
          )}
        />
      );
    case 'asymmetric':
      return <path d={polygon([1, 1], [w - 1, 1], [w - 1, h - 1], [1, h - 1], [slant, h / 2])} />;
    case 'leanRight':
      return <path d={polygon([slant, 1], [w - 1, 1], [w - slant, h - 1], [1, h - 1])} />;
    case 'leanLeft':
      return <path d={polygon([1, 1], [w - slant, 1], [w - 1, h - 1], [slant, h - 1])} />;
    case 'trapezoid':
      return <path d={polygon([slant, 1], [w - slant, 1], [w - 1, h - 1], [1, h - 1])} />;
    case 'trapezoidAlt':
      return <path d={polygon([1, 1], [w - 1, 1], [w - slant, h - 1], [slant, h - 1])} />;
  }
}

type TProps = {
  shape: TFlowShape;
  width: number;
  height: number;
};

export default function FlowShape({ shape, width, height }: TProps) {
  return (
    <svg
      aria-hidden
      width={width}
      height={height}
      className="fill-card stroke-current stroke-[1.5]"
    >
      {outline(shape, width, height)}
    </svg>
  );
}
