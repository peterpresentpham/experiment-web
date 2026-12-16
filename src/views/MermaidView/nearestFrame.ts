/** How far outside a frame a drop still counts as inside it, in screen pixels. */
const SNAP_DISTANCE = 40;

/** The closest frame within reach of a point, leaving out the ones in `skip`. */
export function nearestFrame(container: Element, x: number, y: number, skip: string[]) {
  let nearest: { id: string; distance: number } | null = null;
  for (const element of container.querySelectorAll('[data-frame]')) {
    const id = element.getAttribute('data-frame')!;
    if (skip.includes(id)) continue;
    const box = element.getBoundingClientRect();
    const distance = Math.hypot(
      Math.max(box.left - x, 0, x - box.right),
      Math.max(box.top - y, 0, y - box.bottom)
    );
    if (distance > SNAP_DISTANCE || (nearest && distance >= nearest.distance)) continue;
    nearest = { id, distance };
  }
  return nearest?.id ?? null;
}
