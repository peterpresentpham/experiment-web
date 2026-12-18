import { parseFlowchart } from './flowchart.parse';
import { serializeFlowchart } from './flowchart.serialize';
import { drawPlain } from './render';
import { tangleOf, tidyChart, TMeasured, TPoint } from './tidy';

const STEP = 5;
/** Points left out at each end of a link, where it meets its shapes. */
const ENDS = 3;
/** Larger diagrams take too long to draw again and again. */
const MAX_LINKS = 80;
const CACHE_LIMIT = 20;
const cache = new Map<string, string>();

function measureSvg(svg: string): TMeasured {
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

/**
 * The same flowchart with its statements in an order that other viewers draw with fewer crossings.
 * Browser only: it draws and measures. Code it cannot improve comes back as it is.
 */
export async function tidyCode(code: string, budgetMs = 1500): Promise<string> {
  const known = cache.get(code);
  if (known !== undefined) return known;
  const parsed = parseFlowchart(code);
  if (!parsed.ok || parsed.chart.edges.length > MAX_LINKS) return code;
  const deadline = performance.now() + budgetMs;
  try {
    const tidied = await tidyChart(parsed.chart, {
      measure: async (chart, layout) => {
        // Lets the page paint between two drawings.
        await new Promise((resolve) => setTimeout(resolve));
        const source = chart == parsed.chart ? code : serializeFlowchart(chart);
        return measureSvg(await drawPlain(source, layout));
      },
      isOver: () => performance.now() > deadline,
    });
    const result = tidied == parsed.chart ? code : serializeFlowchart(tidied);
    const oldest = cache.keys().next();
    if (cache.size >= CACHE_LIMIT && !oldest.done) cache.delete(oldest.value);
    cache.set(code, result);
    return result;
  } catch {
    // Code that does not draw is still worth copying.
    return code;
  }
}
