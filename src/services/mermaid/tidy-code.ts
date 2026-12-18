import { parseFlowchart } from './flowchart.parse';
import { serializeFlowchart } from './flowchart.serialize';
import { measureSvg } from './measure-svg';
import { drawPlain } from './render';
import { tidyChart } from './tidy';

/** Larger diagrams take too long to draw again and again. */
const MAX_LINKS = 80;
const CACHE_LIMIT = 20;
const cache = new Map<string, string>();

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
