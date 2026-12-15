type TProps = {
  label: string;
  value: string;
  options: ReadonlyArray<readonly [string, string]>;
  onChange: (value: string) => void;
};

/** A compact select for the selection bar, named by its tooltip. */
export default function BarSelect({ label, value, options, onChange }: TProps) {
  return (
    <select
      aria-label={label}
      title={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-8 max-w-40 rounded-md border border-input bg-background px-2 text-sm"
    >
      {options.map(([key, name]) => (
        <option key={key} value={key}>
          {name}
        </option>
      ))}
    </select>
  );
}
