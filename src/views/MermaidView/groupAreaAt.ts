/** The smallest group area around a point of the screen, or null. */
export function groupAreaAt(container: Element, x: number, y: number) {
  let found: { id: string; size: number } | null = null;
  for (const area of container.querySelectorAll('[data-group-area]')) {
    const box = area.getBoundingClientRect();
    if (x < box.left || x > box.right || y < box.top || y > box.bottom) continue;
    const size = box.width * box.height;
    if (!found || size < found.size) {
      found = { id: area.getAttribute('data-group-area')!, size };
    }
  }
  return found?.id ?? null;
}
