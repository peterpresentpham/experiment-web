'use client';

import { useLayoutEffect, useRef } from 'react';
import { annotateDiagram } from 'src/services/mermaid/diagram-dom';
import { withFixedSize } from 'src/services/mermaid/export';
import { TFlowchart } from 'src/types/mermaid.type';
import type { TSelection } from './useDiagramEditing';

type TOptions = {
  svg: string;
  isCurrent: boolean;
  chart: TFlowchart | null;
  selection: TSelection | null;
};

/**
 * Inserts the drawing by hand, so that React never overwrites what is added to it afterwards: the
 * ids that make it clickable and the mark on the selected element. Returns the ref of the host.
 */
export default function useAnnotatedSvg({ svg, isCurrent, chart, selection }: TOptions) {
  const host = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    // Mermaid sanitizes its output at the strict security level.
    host.current!.innerHTML = svg ? withFixedSize(svg) : '';
  }, [svg]);

  useLayoutEffect(() => {
    const element = host.current!.querySelector('svg');
    if (!element) return;
    // An outdated drawing keeps its old tags: tagging it with the new model would mislead.
    if (isCurrent && chart && !element.querySelector('[data-node], [data-link], [data-frame]')) {
      annotateDiagram(element, chart);
    }
    element.querySelectorAll('[data-selected]').forEach((item) => {
      item.removeAttribute('data-selected');
    });
    if (!selection) return;
    const selector =
      selection.type === 'edge'
        ? `[data-link="${selection.index}"]`
        : selection.type === 'many'
          ? selection.ids.map((id) => `[data-node="${id}"], [data-frame="${id}"]`).join(', ')
          : selection.type === 'node'
            ? `[data-node="${selection.id}"], [data-group="${selection.id}"], [data-group-area="${selection.id}"]`
            : `[data-frame="${selection.id}"]`;
    element.querySelectorAll(selector).forEach((item) => item.setAttribute('data-selected', ''));
  }, [svg, isCurrent, chart, selection]);

  return host;
}
