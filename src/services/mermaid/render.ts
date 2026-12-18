import { parseFlowchart } from './flowchart.parse';
import { serializeFlowchart } from './flowchart.serialize';
import { groupLayout } from './groups-layout';
import { drawGroups } from './groups-svg';

let renderCount = 0;
let queue: Promise<unknown> = Promise.resolve();

/**
 * Renders in the browser. Mermaid keeps global configuration, so calls run one at a time.
 * `groupAreas` draws groups as areas around their members, the way this editor shows them.
 * `securityLevel: 'strict'` matters: a shared link puts someone else's code on this page.
 */
export function renderMermaid(
  code: string,
  isDark: boolean,
  { groupAreas = true, htmlLabels = true } = {}
) {
  const task = queue.then(async () => {
    const { default: mermaid } = await import('mermaid');
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      suppressErrorRendering: true,
      theme: isDark ? 'dark' : 'default',
      // HTML labels, as GitHub draws them: only they show font sizes inside a label. Some browsers
      // (Safari) refuse a PNG made from their `foreignObject`, so the export can ask for SVG text.
      htmlLabels,
      // The default label background is half transparent, so links strike through their text.
      themeCSS: '.edgeLabel rect { opacity: 1 !important; }',
      // ELK orders shapes to keep links from crossing and linked shapes close, and routes links
      // at right angles. It is only how this page draws: the code stays plain, and a diagram can
      // still choose another layout in its own config.
      layout: 'elk',
      flowchart: { curve: 'linear' },
    });
    const draw = async (source: string) =>
      (await mermaid.render(`mermaid-studio-${++renderCount}`, source)).svg;
    const parsed = groupAreas ? parseFlowchart(code) : null;
    if (!parsed?.ok) return draw(code);
    // A group that cannot be an area is drawn as a node, and the rest are laid out again.
    const asNodes = new Set<string>();
    for (;;) {
      const layout = groupLayout(parsed.chart, asNodes);
      if (!layout) return draw(code);
      const drawn = drawGroups(await draw(serializeFlowchart(layout.chart)), parsed.chart, layout);
      if (drawn.failed.length == 0) return drawn.svg;
      drawn.failed.forEach((id) => asNodes.add(id));
    }
  });
  queue = task.catch(() => {});
  return task;
}

/** Draws code the way other viewers do, without this page's look, to measure the result. */
export function drawPlain(code: string, layout: 'dagre' | 'elk') {
  const task = queue.then(async () => {
    const { default: mermaid } = await import('mermaid');
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      suppressErrorRendering: true,
      layout,
    });
    return (await mermaid.render(`mermaid-studio-${++renderCount}`, code)).svg;
  });
  queue = task.catch(() => {});
  return task;
}
