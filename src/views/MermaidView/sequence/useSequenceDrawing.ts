'use client';

import { useLayoutEffect, useRef } from 'react';
import { withFixedSize } from 'src/services/mermaid/export';
import { annotateSequence, TSeqLayout } from 'src/services/mermaid/sequence-dom';
import { TSequence } from 'src/types/mermaid.type';
import type { TSeqSelection } from './useSequenceEditing';

type TOptions = {
  svg: string;
  isCurrent: boolean;
  sequence: TSequence | null;
  selection: TSeqSelection | null;
};

/**
 * Inserts the drawing by hand, so that React never overwrites what is added to it: the hit areas
 * and the mark on the selected element. Returns the host's ref and where things are drawn.
 */
export default function useSequenceDrawing({ svg, isCurrent, sequence, selection }: TOptions) {
  const host = useRef<HTMLDivElement>(null);
  const layout = useRef<TSeqLayout | null>(null);

  useLayoutEffect(() => {
    // Mermaid sanitizes its output at the strict security level.
    host.current!.innerHTML = svg ? withFixedSize(svg) : '';
    layout.current = null;
  }, [svg]);

  useLayoutEffect(() => {
    const root = host.current!.querySelector('svg');
    if (!root) return;
    // An outdated drawing is left untagged: its statements are not the code's.
    if (isCurrent && sequence && !root.querySelector('[data-seq-layer]')) {
      layout.current = annotateSequence(root, sequence);
    }
    root
      .querySelectorAll('[data-selected]')
      .forEach((item) => item.removeAttribute('data-selected'));
    if (!selection) return;
    const selector =
      selection.type == 'col'
        ? `[data-seq-col="${CSS.escape(selection.id)}"]`
        : `[data-seq-step="${selection.index}"]`;
    root.querySelectorAll(selector).forEach((item) => item.setAttribute('data-selected', ''));
  }, [svg, isCurrent, sequence, selection]);

  return { hostRef: host, layoutRef: layout };
}
