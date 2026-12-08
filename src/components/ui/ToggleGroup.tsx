"use client";

export interface ToggleOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface ToggleGroupProps<T extends string> {
  label?: string;
  value: T;
  options: ToggleOption<T>[];
  onChange: (value: T) => void;
}

export function ToggleGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: ToggleGroupProps<T>) {
  return (
    <div className="flex flex-col gap-1">
      {label ? (
        <span className="text-xs font-bold text-foreground">{label}</span>
      ) : null}
      <div className="inline-flex flex-wrap border border-border rounded-sm bg-surface-muted p-0.5 gap-0.5">
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={opt.disabled}
              onClick={() => onChange(opt.value)}
              className={`px-2.5 py-1 text-xs font-bold rounded-sm transition-colors duration-150 ${
                opt.disabled
                  ? "opacity-40 cursor-not-allowed text-muted"
                  : "cursor-pointer"
              } ${
                active
                  ? "bg-surface text-foreground border border-border"
                  : "text-muted hover:text-foreground border border-transparent"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
