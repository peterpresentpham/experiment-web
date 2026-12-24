import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, X } from 'lucide-react';
import IconButton from 'src/components/buttons/IconButton';
import { useMessages } from 'src/i18n/client';
import { caroMessages } from 'src/i18n/messages/caro/client';

type TProps = {
  /** Moves shown on the board. */
  count: number;
  total: number;
  onChange: (count: number) => void;
  onClose: () => void;
};

/** Steps through a finished game. */
export default function CaroReplayBar({ count, total, onChange, onClose }: TProps) {
  const { replay: text } = useMessages(caroMessages);
  const buttons = [
    { label: text.first, icon: ChevronFirst, target: 1, disabled: count <= 1 },
    { label: text.previous, icon: ChevronLeft, target: count - 1, disabled: count <= 1 },
    { label: text.next, icon: ChevronRight, target: count + 1, disabled: count >= total },
    { label: text.last, icon: ChevronLast, target: total, disabled: count >= total },
  ];

  return (
    <div
      role="group"
      aria-label={text.title}
      className="flex items-center gap-1 rounded-xl border bg-card p-1.5"
    >
      {buttons.slice(0, 2).map(({ label, icon: Icon, target, disabled }) => (
        <IconButton
          key={label}
          aria-label={label}
          disabled={disabled}
          onClick={() => onChange(target)}
        >
          <Icon size={22} />
        </IconButton>
      ))}
      <input
        type="range"
        min={1}
        max={total}
        value={count}
        aria-label={text.move(count, total)}
        onChange={(event) => onChange(Number(event.target.value))}
        className="min-w-0 flex-1 accent-primary"
      />
      <span className="px-1 text-sm whitespace-nowrap tabular-nums">
        {count}/{total}
      </span>
      {buttons.slice(2).map(({ label, icon: Icon, target, disabled }) => (
        <IconButton
          key={label}
          aria-label={label}
          disabled={disabled}
          onClick={() => onChange(target)}
        >
          <Icon size={22} />
        </IconButton>
      ))}
      <IconButton aria-label={text.close} title={text.close} onClick={onClose}>
        <X size={20} />
      </IconButton>
    </div>
  );
}
