import type { SelectHTMLAttributes } from "react";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
}

export function Select({
  label,
  helperText,
  id,
  className = "",
  children,
  ...props
}: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      {label ? (
        <label htmlFor={id} className="text-xs font-bold text-foreground">
          {label}
        </label>
      ) : null}
      <select
        id={id}
        className={`w-full bg-surface text-foreground border border-border rounded-sm px-2.5 py-1.5 text-sm transition-colors duration-150 cursor-pointer hover:border-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary ${className}`}
        {...props}
      >
        {children}
      </select>
      {helperText ? (
        <span className="text-xs text-muted">{helperText}</span>
      ) : null}
    </div>
  );
}
