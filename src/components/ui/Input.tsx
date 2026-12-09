import type { InputHTMLAttributes, ReactNode } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode;
  helperText?: string;
}

export function Input({
  label,
  helperText,
  id,
  className = "",
  ...props
}: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label ? (
        <label htmlFor={id} className="text-xs font-normal text-muted">
          {label}
        </label>
      ) : null}
      <input
        id={id}
        className={`w-full bg-surface text-foreground border border-border px-2.5 py-1.5 text-sm tabular-nums transition-colors duration-150 hover:border-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary ${className}`}
        {...props}
      />
      {helperText ? (
        <span className="text-xs text-muted">{helperText}</span>
      ) : null}
    </div>
  );
}
