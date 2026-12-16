export type TNudge = 'left' | 'right' | 'up' | 'down';
export type TBox = { id: string; x: number; y: number; width: number; height: number };

/** The nearest box on that side which shares a row (for left and right) or a column with `box`. */
export function neighborOf(box: TBox, others: TBox[], nudge: TNudge) {
  const isHorizontal = nudge == 'left' || nudge == 'right';
  const sign = nudge == 'right' || nudge == 'down' ? 1 : -1;
  const center = (item: TBox) => ({ x: item.x + item.width / 2, y: item.y + item.height / 2 });
  const from = center(box);

  let nearest: { id: string; distance: number } | null = null;
  for (const other of others) {
    if (other.id == box.id) continue;
    const to = center(other);
    const distance = (isHorizontal ? to.x - from.x : to.y - from.y) * sign;
    const offset = Math.abs(isHorizontal ? to.y - from.y : to.x - from.x);
    const reach = (isHorizontal ? box.height + other.height : box.width + other.width) / 2;
    if (distance <= 0 || offset >= reach) continue;
    if (!nearest || distance < nearest.distance) nearest = { id: other.id, distance };
  }
  return nearest?.id ?? null;
}

/** The smallest box around all of them. */
export function enclosing(boxes: TBox[]): TBox | null {
  if (boxes.length == 0) return null;
  const x = Math.min(...boxes.map((box) => box.x));
  const y = Math.min(...boxes.map((box) => box.y));
  return {
    id: '',
    x,
    y,
    width: Math.max(...boxes.map((box) => box.x + box.width)) - x,
    height: Math.max(...boxes.map((box) => box.y + box.height)) - y,
  };
}
