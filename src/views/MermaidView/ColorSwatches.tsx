import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { cn } from 'src/lib/utils';
import { NODE_COLORS, TNodeColor } from 'src/services/mermaid/flowchart.style';

type TProps = {
  value: TNodeColor | null;
  onChange: (color: TNodeColor | null) => void;
};

export default function ColorSwatches({ value, onChange }: TProps) {
  const { panel } = useMessages(mermaidMessages);
  const options = [null, ...(Object.keys(NODE_COLORS) as TNodeColor[])];

  return (
    <div role="group" aria-label={panel.color} className="flex items-center gap-1">
      {options.map((color) => {
        const name = color ? panel.colors[color] : panel.noColor;
        return (
          <button
            key={color ?? 'none'}
            type="button"
            aria-label={name}
            title={name}
            aria-pressed={value === color}
            onClick={() => onChange(color)}
            style={color ? { background: NODE_COLORS[color].fill } : undefined}
            className={cn(
              'size-5 rounded-full border-2 outline-none focus-visible:ring-2 focus-visible:ring-ring',
              // The first swatch takes the colour away, shown as a struck-through circle.
              !color &&
                'bg-[linear-gradient(135deg,transparent_45%,var(--destructive)_45%_55%,transparent_55%)]',
              value === color && 'ring-2 ring-primary ring-offset-1 ring-offset-popover'
            )}
          />
        );
      })}
    </div>
  );
}
