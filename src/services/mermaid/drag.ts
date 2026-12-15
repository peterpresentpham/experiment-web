import { TFlowchart } from 'src/types/mermaid.type';
import { canConnect, moveInto, parentOf } from './flowchart.frames';

/** What lies under the pointer. */
export type TTarget =
  | { type: 'node'; id: string }
  | { type: 'frame'; id: string; onTitle: boolean }
  | { type: 'edge'; index: number };

export type TDragIntent =
  | { kind: 'link'; to: string }
  | { kind: 'move'; frame: string | undefined }
  | { kind: 'create' }
  | { kind: 'blocked' };

/**
 * Meaning of dropping a node or a frame somewhere:
 * on a node or a frame title it links; on the body of another frame, or out of its own frame, it
 * moves; on the background it already sits on, a node grows a new linked one.
 */
export function dragIntent(
  chart: TFlowchart,
  source: { type: 'node' | 'frame'; id: string },
  over: TTarget | null
): TDragIntent | null {
  if (over?.type == 'edge') return null;
  if (over?.type == 'node' || (over?.type == 'frame' && over.onTitle && source.type == 'node')) {
    if (over.id == source.id) return null;
    return canConnect(chart, source.id, over.id)
      ? { kind: 'link', to: over.id }
      : { kind: 'blocked' };
  }

  const destination = over?.id;
  if (destination == source.id) return null;
  if (destination != parentOf(chart, source.id)) {
    return moveInto(chart, source.id, destination)
      ? { kind: 'move', frame: destination }
      : { kind: 'blocked' };
  }
  return source.type == 'node' ? { kind: 'create' } : null;
}
