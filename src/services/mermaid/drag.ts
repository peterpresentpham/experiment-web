import { TFlowchart } from 'src/types/mermaid.type';
import { canConnect, moveInto, parentOf } from './flowchart.frames';

/** What lies under the pointer. */
export type TTarget =
  | { type: 'node'; id: string; after?: boolean }
  | { type: 'frame'; id: string; onTitle: boolean }
  | { type: 'edge'; index: number };

export type TDragIntent =
  | { kind: 'link'; to: string }
  | { kind: 'move'; frame: string | undefined }
  | { kind: 'create' }
  | { kind: 'reorder'; sibling: string; after: boolean }
  | { kind: 'linked' }
  /** Into a group: a dotted link from the group to the node. */
  | { kind: 'join'; group: string }
  | { kind: 'blocked' };

/** What is being dragged: a shape or a frame itself, or the link handle on its edge. */
export type TDragSource = { type: 'node' | 'frame'; id: string; isPort?: boolean };

function linkTo(chart: TFlowchart, from: string, to: string): TDragIntent | null {
  if (from == to) return null;
  return canConnect(chart, from, to) ? { kind: 'link', to } : { kind: 'blocked' };
}

function besideSibling(
  chart: TFlowchart,
  source: TDragSource,
  over: { id: string; after?: boolean }
): TDragIntent | null {
  if (source.type != 'node') return null;
  // Two shapes joined by a link are ordered by that link.
  const isLinked = chart.edges.some(
    ({ source: from, target: to }) =>
      (from == source.id && to == over.id) || (from == over.id && to == source.id)
  );
  return isLinked ? { kind: 'linked' } : { kind: 'reorder', sibling: over.id, after: !!over.after };
}

/**
 * Meaning of dropping something somewhere. The link handle always links. A shape or a frame moves
 * into whichever other frame it is dropped in, anywhere in it, including onto its title or onto a
 * shape it holds. Dropped on a sibling, a node goes before or after it. Anywhere else nothing
 * happens, so a drop that misses leaves the diagram alone.
 */
export function dragIntent(
  chart: TFlowchart,
  source: TDragSource,
  over: TTarget | null
): TDragIntent | null {
  if (over?.type == 'edge') return null;
  const parent = parentOf(chart, source.id);
  if (source.isPort) {
    if (over && (over.type == 'node' || over.onTitle || over.id != parent)) {
      return linkTo(chart, source.id, over.id);
    }
    return source.type == 'node' ? { kind: 'create' } : null;
  }

  let destination = over?.id;
  if (over?.type == 'node') {
    if (over.id == source.id) return null;
    destination = parentOf(chart, over.id);
    if (destination == source.id) return null;
    if (destination == parent) return besideSibling(chart, source, over);
  }
  if (destination == source.id) return null;
  if (destination != parent) {
    return moveInto(chart, source.id, destination)
      ? { kind: 'move', frame: destination }
      : { kind: 'blocked' };
  }
  return null;
}
