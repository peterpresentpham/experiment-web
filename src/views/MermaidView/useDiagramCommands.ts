'use client';

import { DragEvent, KeyboardEvent } from 'react';
import { useMermaidStore } from 'src/states/mermaid.state';
import { SHAPE_DRAG_TYPE, TPaletteItem } from './ShapePalette';
import { targetAt } from './targetAt';
import useDiagramEditing from './useDiagramEditing';

/** What the palette, the keyboard and the add button do to the diagram. */
export default function useDiagramCommands(editing: ReturnType<typeof useDiagramEditing>) {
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

  /** The "add" button of the selection bar. */
  function addFromSelection() {
    if (selection?.type === 'node') editing.create('rect', { from: selection.id });
    else if (selection?.type === 'frame') editing.create('rect', { frame: selection.id });
  }

  function onKeyDown(event: KeyboardEvent) {
    const { tagName } = event.target as HTMLElement;
    if (['TEXTAREA', 'INPUT', 'SELECT'].includes(tagName)) return;
    const focused = targetAt(event.target as Element);
    if (event.key === 'Enter' && focused) {
      editing.setSelection(focused);
      editing.focusLabel();
    } else if (event.key === 'Escape') {
      editing.setSelection(null);
      editing.setConnectingFrom(null);
    } else if ((event.key === 'Delete' || event.key === 'Backspace') && selection) {
      event.preventDefault();
      editing.remove();
    } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      const { fn } = useMermaidStore.getState();
      if (event.shiftKey) fn.redo();
      else fn.undo();
    }
  }

  function onDoubleClick(element: Element) {
    if (!element.closest('[data-surface]')) return;
    const target = targetAt(element);
    if (!target) editing.create('rect');
    else if (target.type === 'frame' && !target.onTitle) {
      editing.create('rect', { frame: target.id });
    } else editing.focusLabel();
  }

  return { onDrop, onPaletteClick, addFromSelection, onKeyDown, onDoubleClick };
}
