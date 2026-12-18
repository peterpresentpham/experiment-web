import { TFlowchart } from 'src/types/mermaid.type';
import { nodeIdOfElement } from './diagram-dom';
import { withFixedSize } from './export';
import {
  borderOf,
  BORDERS,
  colorOf,
  isTransparent,
  NODE_COLORS,
  TNodeColor,
} from './flowchart.style';
import { ANCHOR, TGroupLayout } from './groups-layout';
import { plainLabel } from './label-format';

// Draws the groups of a chart as areas around their members, onto the drawing Mermaid made of the
// variant from `groups-layout.ts`. Groups that share members get areas that overlap. An area is a
// rectangle, so a group whose members cannot be enclosed without enclosing anything else is
// reported back, to be drawn as a node instead.

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const LABEL_HEIGHT = 22;
const PADDING = 12;
/** Extra room per level, so that the borders of overlapping areas stay apart. */
const LEVEL_STEP = 8;

function create(name: string, attributes: Record<string, string | number>) {
  const element = document.createElementNS(SVG_NAMESPACE, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, `${value}`);
  return element;
}

type TBox = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;

const overlaps = (a: TBox, b: TBox) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

function hull(boxes: DOMRect[]) {
  const left = Math.min(...boxes.map((box) => box.left));
  const top = Math.min(...boxes.map((box) => box.top));
  const right = Math.max(...boxes.map((box) => box.right));
  const bottom = Math.max(...boxes.map((box) => box.bottom));
  return new DOMRect(left, top, right - left, bottom - top);
}

/** A level for each box, so that boxes which overlap never share one. */
export function levelsOf(boxes: TBox[]) {
  const levels: number[] = [];
  const order = boxes.map((_, index) => index).sort((a, b) => boxes[a].left - boxes[b].left);
  for (const index of order) {
    const taken = new Set(
      boxes.flatMap((other, at) =>
        levels[at] !== undefined && overlaps(other, boxes[index]) ? [levels[at]] : []
      )
    );
    let level = 0;
    while (taken.has(level)) level++;
    levels[index] = level;
  }
  return levels;
}

/** The boxes of the nodes, in the coordinates of the whole drawing. */
function measure(root: SVGSVGElement, toRoot: DOMMatrix) {
  const boxes = new Map<string, DOMRect>();
  root.querySelectorAll<SVGGraphicsElement>('g.node').forEach((node) => {
    const id = nodeIdOfElement(node.id);
    if (!id) return;
    const box = node.getBBox();
    const matrix = toRoot.multiply(node.getScreenCTM()!);
    const from = new DOMPoint(box.x, box.y).matrixTransform(matrix);
    const to = new DOMPoint(box.x + box.width, box.y + box.height).matrixTransform(matrix);
    boxes.set(id, new DOMRect(from.x, from.y, to.x - from.x, to.y - from.y));
  });
  return boxes;
}

const COLORS = Object.keys(NODE_COLORS) as TNodeColor[];

/** The look of a group, from the style written for its node, or else a colour of its own. */
function lookOf(chart: TFlowchart, id: string, index: number) {
  const color = colorOf(chart, id) ?? COLORS[index % COLORS.length];
  const isClear = isTransparent(chart, id);
  return {
    fill: isClear ? 'none' : NODE_COLORS[color].fill,
    stroke: NODE_COLORS[color].stroke,
    dash: BORDERS[borderOf(chart, id)] ?? 'none',
  };
}

/** Mermaid names the elements of a link after its ends: the variant's ends are not the code's. */
function renameLinks(root: SVGSVGElement, renamed: Map<string, string>) {
  for (const element of root.querySelectorAll('[data-id^="L_"], [id*="-L_"]')) {
    const dataId = element.getAttribute('data-id');
    if (dataId && renamed.has(dataId)) element.setAttribute('data-id', renamed.get(dataId)!);
    const match = /^(.*-)(L_.+)$/.exec(element.id);
    if (match && renamed.has(match[2])) element.id = match[1] + renamed.get(match[2]);
  }
}

const STEP = 2;

/** Points of a path, every `STEP` along it, without the ones on a straight stretch. */
function pointsOf(path: SVGPathElement, from: number, to: number) {
  const points: DOMPoint[] = [];
  for (let at = from; ; at = Math.min(at + STEP, to)) {
    const point = path.getPointAtLength(at);
    const [a, b] = points.slice(-2);
    // Drops the middle one of three points in a line.
    if (a && b && Math.abs((b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x)) < 0.5) {
      points.pop();
    }
    points.push(point);
    if (at >= to) return points;
  }
}

/**
 * Cuts a link where it enters the area of a group, at its end (`atEnd`) or its start. Mermaid laid
 * the link out to a member inside the area: its route stays, only the part inside goes.
 */
function trimLink(
  root: SVGSVGElement,
  toRoot: DOMMatrix,
  domId: string,
  area: DOMRect,
  atEnd: boolean
) {
  const path = root.querySelector<SVGPathElement>(`path[data-id="${domId}"]`);
  if (!path) return;
  // The path may sit in a translated group: the area in the path's own coordinates.
  const toPath = toRoot.multiply(path.getScreenCTM()!).inverse();
  const [min, max] = [
    new DOMPoint(area.left, area.top).matrixTransform(toPath),
    new DOMPoint(area.right, area.bottom).matrixTransform(toPath),
  ];
  const isInside = (at: number) => {
    const { x, y } = path.getPointAtLength(at);
    return x >= min.x && x <= max.x && y >= min.y && y <= max.y;
  };
  const length = path.getTotalLength();
  let cut = atEnd ? 0 : length;
  // Walks in from the end outside the area until the path enters it.
  while (atEnd ? cut < length && !isInside(cut) : cut > 0 && !isInside(cut)) {
    cut += atEnd ? STEP / 2 : -STEP / 2;
  }
  if (atEnd ? cut <= 0 : cut >= length) return;
  const points = atEnd ? pointsOf(path, 0, cut) : pointsOf(path, cut, length);
  path.setAttribute('d', points.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(''));
  const middle = path.getPointAtLength(path.getTotalLength() / 2);
  const label = root.querySelector(`g.label[data-id="${domId}"]`)?.parentElement;
  if (label?.classList.contains('edgeLabel')) {
    // The label stays on the part that is left.
    const toLabel = toRoot.multiply(path.getScreenCTM()!);
    const { x, y } = middle
      .matrixTransform(toLabel)
      .matrixTransform(
        toRoot.multiply((label.parentNode as SVGGraphicsElement).getScreenCTM()!).inverse()
      );
    label.setAttribute('transform', `translate(${x}, ${y})`);
  }
}

/**
 * Draws the groups of `layout` as areas. Browser only: it measures. `failed` lists the groups
 * that cannot be drawn truthfully as areas, and then nothing is drawn.
 */
export function drawGroups(svg: string, chart: TFlowchart, layout: TGroupLayout) {
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;left:-100000px;top:0;visibility:hidden';
  host.innerHTML = withFixedSize(svg);
  document.body.append(host);
  try {
    const root = host.querySelector('svg')!;
    root
      .querySelectorAll(`g.node[id*="${ANCHOR}"], [data-id*="${ANCHOR}"]`)
      .forEach((element) => element.remove());
    const toRoot = root.getScreenCTM()!.inverse();
    const boxes = measure(root, toRoot);
    const hulls = layout.groups.map((group) => hull(group.members.map((id) => boxes.get(id)!)));
    const failed = layout.groups.flatMap((group, index) =>
      [...boxes].some(([id, box]) => !group.members.includes(id) && overlaps(box, hulls[index]))
        ? [group.id]
        : []
    );
    if (failed.length > 0) return { svg, failed };

    renameLinks(root, layout.renamed);
    const levels = levelsOf(hulls);
    const areas = new Map<string, DOMRect>();
    const below = create('g', { 'data-group-areas': '' });
    // Borders and titles go over everything, so that no link lying across a title takes its clicks.
    const above = create('g', { 'data-group-borders': '' });
    const titles: Element[] = [];
    const view = root.viewBox.baseVal;
    let [left, top, right, bottom] = [view.x, view.y, view.x + view.width, view.y + view.height];

    layout.groups.forEach((group, index) => {
      const box = hulls[index];
      const side = PADDING + levels[index] * LEVEL_STEP;
      const x = box.left - side;
      const y = box.top - 4 - LABEL_HEIGHT * (levels[index] + 1);
      const width = box.right + side - x;
      const height = box.bottom + side - y;
      areas.set(group.id, new DOMRect(x, y, width, height));
      const look = lookOf(chart, group.id, index);
      const shape = { x, y, width, height, rx: 14, 'pointer-events': 'none' };
      // The fill lies behind everything. The border lies over frames, whose fill would hide it.
      if (look.fill != 'none') {
        below.append(create('rect', { ...shape, fill: look.fill, 'fill-opacity': 0.45 }));
      }
      above.append(
        create('rect', {
          ...shape,
          'data-group-area': group.id,
          fill: 'none',
          stroke: look.stroke,
          'stroke-width': 1.5,
          'stroke-dasharray': look.dash,
        })
      );
      const title = create('text', {
        x: x + 12,
        y: y + 16,
        'data-group': group.id,
        style: `fill:${look.stroke};font-size:12px;font-weight:600`,
      });
      title.textContent = plainLabel(group.label).replace(/\s+/g, ' ').trim() || ' ';
      titles.push(title);
      [left, top] = [Math.min(left, x - 4), Math.min(top, y - 4)];
      [right, bottom] = [Math.max(right, x + width + 4), Math.max(bottom, y + height + 4)];
    });

    // Links to a group were laid out to one of its members; they end at the area instead.
    for (const { domId, source, target } of layout.edges) {
      const targetArea = target && areas.get(target);
      const sourceArea = source && areas.get(source);
      if (targetArea) trimLink(root, toRoot, domId, targetArea, true);
      if (sourceArea) trimLink(root, toRoot, domId, sourceArea, false);
    }

    above.append(...titles);
    root.insertBefore(below, root.querySelector(':scope > g') ?? root.firstChild);
    root.append(above);
    root.setAttribute('viewBox', `${left} ${top} ${right - left} ${bottom - top}`);
    root.setAttribute('width', `${right - left}`);
    root.setAttribute('height', `${bottom - top}`);
    return { svg: new XMLSerializer().serializeToString(root), failed };
  } finally {
    host.remove();
  }
}
