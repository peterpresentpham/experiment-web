import { TFlowchart } from 'src/types/mermaid.type';
import { plainLabel } from './label-format';

// Ties the elements of a rendered flowchart back to the parsed model, so that the drawing itself
// can be clicked and dragged. It depends on the ids Mermaid writes; the tests pin them down.

/** Mermaid ids of the links, in model order: the second link of a pair is numbered 2, not 1. */
export function edgeDomIds(chart: TFlowchart) {
  const seen = new Map<string, number>();
  return chart.edges.map(({ source, target }) => {
    const pair = `L_${source}_${target}_`;
    const count = seen.get(pair) ?? 0;
    seen.set(pair, count + 1);
    return `${pair}${count == 0 ? 0 : count + 1}`;
  });
}

export function nodeIdOfElement(elementId: string) {
  return /(?:^|-)flowchart-(.+)-\d+$/.exec(elementId)?.[1];
}

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
/** Height of the grab strip over a frame's title. */
const TITLE_HEIGHT = 34;

function makeFocusable(element: Element, label: string) {
  element.setAttribute('tabindex', '0');
  element.setAttribute('role', 'button');
  element.setAttribute('aria-label', label);
}

/**
 * Frames are drawn as `g.cluster`, or as a plain `g.node` while they are empty. A strip over the
 * title is the handle that moves the frame; the rest of it stays background.
 */
function annotateFrames(svg: SVGSVGElement, chart: TFlowchart) {
  const frames = new Map(chart.subgraphs.map((frame) => [frame.id, frame]));
  svg.querySelectorAll('g.cluster, g.node').forEach((element) => {
    const frame = frames.get(element.id.replace(/^mermaid-studio-\d+-/, ''));
    if (!frame) return;
    element.setAttribute('data-frame', frame.id);
    makeFocusable(element, frame.title);
    const box = element.classList.contains('cluster') && element.querySelector(':scope > rect');
    if (!box) return;
    const handle = svg.ownerDocument.createElementNS(SVG_NAMESPACE, 'rect');
    for (const name of ['x', 'y', 'width']) {
      handle.setAttribute(name, box.getAttribute(name) ?? '0');
    }
    handle.setAttribute('height', `${TITLE_HEIGHT}`);
    handle.setAttribute('data-frame-title', '');
    element.append(handle);
  });
}

/** The dot on the right edge of a shape or a frame, dragged to draw a link from it. */
function addPort(element: SVGGraphicsElement) {
  // Not available where nothing is laid out, such as in tests.
  if (typeof element.getBBox != 'function') return;
  const box = element.getBBox();
  const port = element.ownerDocument.createElementNS(SVG_NAMESPACE, 'circle');
  port.setAttribute('cx', `${box.x + box.width}`);
  port.setAttribute('cy', `${box.y + box.height / 2}`);
  port.setAttribute('r', '8');
  port.setAttribute('data-port', '');
  element.append(port);
}

export function annotateDiagram(svg: SVGSVGElement, chart: TFlowchart) {
  const nodes = new Map(chart.nodes.map((node) => [node.id, node]));
  svg.querySelectorAll('g.node').forEach((element) => {
    const node = nodes.get(nodeIdOfElement(element.id) ?? '');
    if (!node) return;
    element.setAttribute('data-node', node.id);
    makeFocusable(element, plainLabel(node.label));
  });
  annotateFrames(svg, chart);
  svg.querySelectorAll<SVGGraphicsElement>('[data-node], [data-frame]').forEach(addPort);

  const indexes = new Map(edgeDomIds(chart).map((id, index) => [id, index]));
  svg.querySelectorAll('[id*="L_"], [data-id^="L_"]').forEach((element) => {
    const index = indexes.get(element.getAttribute('data-id') ?? element.id);
    if (index === undefined) return;
    element.setAttribute('data-link', `${index}`);
    // A hidden link gets no hit area: it often lies under a visible one and would take its clicks.
    if (element.tagName.toLowerCase() != 'path' || chart.edges[index].line == 'invisible') return;
    // Links are too thin to hit, above all with a finger: an unseen wider copy takes the pointer.
    const target = svg.ownerDocument.createElementNS(SVG_NAMESPACE, 'path');
    target.setAttribute('d', element.getAttribute('d') ?? '');
    target.setAttribute('data-link', `${index}`);
    target.setAttribute('data-hit', '');
    element.after(target);
  });
}
