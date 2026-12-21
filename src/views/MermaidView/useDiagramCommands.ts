'use client';

import { DragEvent, KeyboardEvent } from 'react';
import { SHAPE_DRAG_TYPE, TPaletteItem } from './ShapePalette';
import { TTarget } from 'src/services/mermaid/drag';
import { TNudge } from 'src/services/mermaid/neighbor';
import { targetAt } from './targetAt';
import { TComponent } from 'src/services/mermaid/shared-nodes';
import useDiagramEditing from './useDiagramEditing';

const NUDGE_KEYS: Partial<Record<string, TNudge>> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

/** What the palette, the keyboard and the add button do to the diagram. */
export default function useDiagramCommands(
  editing: ReturnType<typeof useDiagramEditing>,
  nudge: (direction: TNudge) => void,
  editText: (target: TTarget) => void
) {
  const { selection } = editing;

  function onDrop(event: DragEvent) {
    const item = event.dataTransfer.getData(SHAPE_DRAG_TYPE) as TPaletteItem;
    if (!item) return;
    event.preventDefault();
    const target = targetAt(event.target as Element);
    if (item === 'frame') {
      if (target?.type === 'node') editing.createFrame({ wrap: target.id });
      else if (target?.type !== 'edge') editing.createFrame({ parent: target?.id });
    } else if (target?.type === 'edge') editing.insert(item, target.index);
    else if (target?.type === 'frame') editing.create(item, { frame: target.id });
    else editing.create(item, { from: target?.id });
  }

  /** A click on the palette acts on the selection, for touch screens and keyboards. */
  function onPaletteClick(item: TPaletteItem) {
    const node = selection?.type === 'node' ? selection.id : undefined;
    const frame = selection?.type === 'frame' ? selection.id : undefined;
    if (item === 'frame') editing.createFrame({ wrap: node, parent: frame });
    else editing.create(item, { from: node, frame });
  }

  function onReuse(component: TComponent) {
    const node = selection?.type === 'node' ? selection.id : undefined;
    const frame = selection?.type === 'frame' ? selection.id : undefined;
    editing.reuse(component, { from: node, frame });
  }

  /** The "add" button of the selection bar. */
  function addFromSelection() {
    if (selection?.type === 'node') editing.create('rect', { from: selection.id });
    else if (selection?.type === 'frame') editing.create('rect', { frame: selection.id });
  }

  function onKeyDown(event: KeyboardEvent) {
    const { tagName, isContentEditable } = event.target as HTMLElement;
    if (['TEXTAREA', 'INPUT'].includes(tagName) || isContentEditable) return;
    // Selects use the arrow keys themselves. Their open list is portalled, yet bubbles to here.
    if ((event.target as Element).closest('[role="combobox"], [role="listbox"]')) return;
    const focused = targetAt(event.target as Element);
    const direction = NUDGE_KEYS[event.key];
    if (
      direction &&
      (selection?.type === 'node' || selection?.type === 'many') &&
      !event.metaKey &&
      !event.ctrlKey
    ) {
      event.preventDefault();
      // The focused shape goes away with the redraw, and the next key would go with it.
      (event.currentTarget as HTMLElement).focus({ preventScroll: true });
      return nudge(direction);
    }
    if (event.key === 'Enter' && focused) {
      event.preventDefault();
      editText(focused);
    } else if (event.key === 'Escape') {
      editing.setSelection(null);
      editing.setConnectingFrom(null);
    } else if ((event.key === 'Delete' || event.key === 'Backspace') && selection) {
      event.preventDefault();
      editing.remove();
    } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'd' && selection) {
      // Also keeps the browser from bookmarking the page.
      event.preventDefault();
      // The focused shape goes away with the redraw, and the next shortcut would go with it.
      (event.currentTarget as HTMLElement).focus({ preventScroll: true });
      editing.duplicate();
    }
  }

  function onDoubleClick(element: Element) {
    if (!element.closest('[data-surface]')) return;
    const target = targetAt(element);
    if (!target) editing.create('rect');
    else if (target.type === 'frame' && !target.onTitle) {
      editing.create('rect', { frame: target.id });
    } else editText(target);
  }

  return { onDrop, onPaletteClick, onReuse, addFromSelection, onKeyDown, onDoubleClick };
}
