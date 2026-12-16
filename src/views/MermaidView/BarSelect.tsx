import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/shadcn/select';

type TProps = {
  label: string;
  value: string;
  options: ReadonlyArray<readonly [string, string]>;
  onChange: (value: string) => void;
  className?: string;
};

/** Stands in for the empty value, which Radix reserves for "nothing selected". */
const EMPTY = '__empty';

/** A compact select for the editor's bars, named by its tooltip. */
export default function BarSelect({ label, value, options, onChange, className }: TProps) {
  return (
    <Select value={value || EMPTY} onValueChange={(next) => onChange(next === EMPTY ? '' : next)}>
      <SelectTrigger size="sm" aria-label={label} title={label} className={className ?? 'max-w-40'}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map(([key, name]) => (
          <SelectItem key={key} value={key || EMPTY}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
