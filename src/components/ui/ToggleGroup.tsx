"use client";

import type { ReactNode } from "react";

export interface ToggleOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  activeClassName?: string;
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
        <span className="text-xs font-normal text-muted">{label}</span>
      ) : null}
      <div className="inline-flex flex-wrap border border-border bg-surface-muted p-0.5 gap-0.5">
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={opt.disabled}
              onClick={() => onChange(opt.value)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-normal transition-colors duration-150 ${
                opt.disabled
                  ? "opacity-40 cursor-not-allowed text-muted"
                  : "cursor-pointer"
              } ${
                active
                  ? opt.activeClassName ?? "bg-surface text-foreground border border-border"
                  : "text-muted hover:text-foreground border border-transparent"
              }`}
            >
              {opt.icon ? <span className="inline-flex shrink-0 items-center">{opt.icon}</span> : null}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
