import { ReactNode } from 'react';
import { Button } from 'src/components/shadcn/button';
import { cn } from 'src/lib/utils';

export type TOption<T> = { value: T; label: ReactNode; disabled?: boolean; lang?: string };

type TProps<T> = {
  /** Names the group for assistive tech. */
  label: string;
  options: ReadonlyArray<TOption<T>>;
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
};

/**
 * Pick one of a few options. The picked one is tinted rather than filled: the solid primary colour
 * is kept for the action of the screen, so the two are never mistaken for each other.
 */
export default function OptionGroup<T extends string | number>(props: TProps<T>) {
  const { label, options, value, onChange, disabled, className } = props;

  return (
    <div
      role="group"
      aria-label={label}
      className={cn('flex flex-wrap items-center gap-1.5', className)}
    >
      {options.map((option) => {
        const isPicked = option.value === value;
        return (
          <Button
            key={option.value}
            size="sm"
            variant="outline"
            lang={option.lang}
            aria-pressed={isPicked}
            disabled={disabled || option.disabled}
            onClick={() => onChange(option.value)}
            className={cn(isPicked && 'border-primary bg-accent text-accent-foreground')}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}
