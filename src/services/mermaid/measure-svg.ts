import { tangleOf, TMeasured, TPoint } from './tidy';

const STEP = 5;
/** Points left out at each end of a link, where it meets its shapes. */
const ENDS = 3;

/** Counts the crossings in a drawn flowchart and locates its shapes. Browser only. */
export function measureSvg(svg: string): TMeasured {
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;left:-100000px;top:0;visibility:hidden';
  host.innerHTML = svg;
  document.body.append(host);
  try {
    const lines = [...host.querySelectorAll<SVGPathElement>('path.flowchart-link')]
      .filter((path) => !path.classList.contains('edge-thickness-invisible'))
      .map((path) => {
        const matrix = path.getScreenCTM()!;
        const length = path.getTotalLength();
        const points: TPoint[] = [];
        for (let at = 0; at <= length; at += STEP) {
          points.push(path.getPointAtLength(at).matrixTransform(matrix));
        }
        return points.slice(ENDS, -ENDS);
      });
    const centers = new Map<string, TPoint>();
    const shapes = [...host.querySelectorAll('g.node')].map((node) => {
      const box = node.getBoundingClientRect();
      const id = /flowchart-(.+)-\d+$/.exec(node.id)?.[1];
      if (id) centers.set(id, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
      return box;
    });
    return { ...tangleOf(lines, shapes), centers };
  } finally {
    host.remove();
  }
}
