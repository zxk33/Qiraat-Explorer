type Option = { value: string; label: string };

export function Selector({
  id,
  label,
  value,
  options,
  onChange,
  className = "",
}: {
  id?: string;
  label: string;
  value: string;
  options: Option[];
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <label
      className={`flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-app-muted ${className}`}
    >
      <span className="shrink-0">{label}</span>
      <select
        id={id}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(e.target.value)}
        className="study-select rounded-full border border-app-border bg-app-card-elevated py-1.5 pl-3 pr-7 text-[11px] font-normal lowercase tracking-normal text-app-text capitalize"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
