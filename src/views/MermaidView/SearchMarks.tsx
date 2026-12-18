import { TView } from 'src/hooks/usePanZoom';
import { cn } from 'src/lib/utils';
import { TDiagramSearch } from './useDiagramSearch';

type TProps = {
  view: TView;
  search: TDiagramSearch;
};

/** Room between a match and its mark, in pixels of the diagram. */
const GAP = 3;

/** Lights up the matches, over the drawing. The one the view is at stands out. */
export default function SearchMarks({ view, search: { boxes, current } }: TProps) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 origin-top-left"
      style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
    >
      {boxes.map(({ x, y, width, height }, index) => (
        <div
          key={index}
          data-search-mark={index === current ? 'current' : ''}
          className={cn(
            'absolute rounded-sm border-solid',
            index === current ? 'border-primary bg-warning/35' : 'border-warning bg-warning/20'
          )}
          style={{
            left: x - GAP,
            top: y - GAP,
            width: width + GAP * 2,
            height: height + GAP * 2,
            // Equally visible however far the diagram is zoomed out.
            borderWidth: (index === current ? 3 : 2) / view.scale,
          }}
        />
      ))}
    </div>
  );
}
