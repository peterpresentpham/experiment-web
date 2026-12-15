'use client';

import { KeyboardEvent, PointerEvent } from 'react';

const MIN_WIDTH = 220;
const KEY_STEP = 24;

type TProps = {
  label: string;
  /** Width of the panel on the left, in pixels; `null` is the default. */
  width: number | null;
  onResize: (width: number | null) => void;
};

/** Divider that sets the width of the panel before it. Double click restores the default. */
export default function PanelResizer({ label, width, onResize }: TProps) {
  function resizeTo(element: HTMLElement, next: number) {
    const total = element.parentElement!.clientWidth;
    onResize(Math.round(Math.min(Math.max(next, MIN_WIDTH), total * 0.7)));
  }

  const panelWidth = (element: Element) =>
    element.previousElementSibling!.getBoundingClientRect().width;

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const element = event.currentTarget;
    if (!element.hasPointerCapture(event.pointerId)) return;
    resizeTo(element, event.clientX - element.parentElement!.getBoundingClientRect().x);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = event.key === 'ArrowLeft' ? -KEY_STEP : KEY_STEP;
    resizeTo(event.currentTarget, panelWidth(event.currentTarget) + step);
  }

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={width ?? undefined}
      tabIndex={0}
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={onPointerMove}
      onKeyDown={onKeyDown}
      onDoubleClick={() => onResize(null)}
      className="group hidden w-2 cursor-col-resize touch-none justify-center outline-none lg:flex"
    >
      <span className="h-full w-0.5 rounded-full transition-colors group-hover:bg-primary/60 group-focus-visible:bg-primary group-active:bg-primary" />
    </div>
  );
}
