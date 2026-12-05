import { Button } from 'src/components/shadcn/button';

type TProps<T extends string> = {
  label: string;
  options: T[];
  names: Record<T, string>;
  value: T;
  disabled: boolean;
  onChange: (value: T) => void;
};

export default function SnakeOptionGroup<T extends string>(props: TProps<T>) {
  const { label, options, names, value, disabled, onChange } = props;

  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1">
      <span className="mr-1 text-sm text-muted-foreground">{label}</span>
      {options.map((option) => (
        <Button
          key={option}
          size="sm"
          variant={option === value ? 'default' : 'outline'}
          aria-pressed={option === value}
          disabled={disabled}
          onClick={() => onChange(option)}
        >
          {names[option]}
        </Button>
      ))}
    </div>
  );
}
