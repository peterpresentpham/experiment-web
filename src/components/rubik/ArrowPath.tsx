type TProps = {
  /** Screen points of the curve, ending where the arrow head goes. */
  points: Array<[number, number]>;
  width?: number;
};

/** A curved arrow, dark with a light outline so it reads on any sticker colour. */
export default function ArrowPath({ points, width = 0.16 }: TProps) {
  const [ex, ey] = points[points.length - 1];
  const [px, py] = points[points.length - 2];
  const angle = Math.atan2(ey - py, ex - px);
  const head = width * 2.6;
  const corner = (turn: number, length: number) =>
    `${ex + Math.cos(angle + turn) * length},${ey + Math.sin(angle + turn) * length}`;
  const tip = corner(0, head * 0.8);
  const path = points.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(' ');
  const triangle = `${tip} ${corner(2.2, head)} ${corner(-2.2, head)}`;
  const layers = [
    { color: '#fff', extra: width * 0.8 },
    { color: '#111827', extra: 0 },
  ];

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {layers.map(({ color, extra }) => (
        <g key={color} stroke={color}>
          <polyline points={path} fill="none" strokeWidth={width + extra} />
          <polygon points={triangle} fill={color} strokeWidth={extra} />
        </g>
      ))}
    </g>
  );
}
