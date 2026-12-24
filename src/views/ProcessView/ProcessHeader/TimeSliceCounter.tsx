import { cn } from 'src/lib/utils';
import { useProcessStateMachine } from 'src/state-machine/process.state-machine';

interface TProps {
  className?: string;
}

export default function TimeSliceCounter({ className }: TProps) {
  const { state } = useProcessStateMachine();

  return (
    <div
      className={cn('flex items-baseline gap-1.5 rounded-md bg-accent px-2.5 py-0.5', className)}
    >
      <span className="font-mono text-xl font-semibold tracking-tighter text-primary tabular-nums">
        {state.context.counter.toString().padStart(4, '0')}
      </span>
      <span className="font-mono text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        ms
      </span>
    </div>
  );
}
