"use client";

import { Check, ChevronDown } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";

export interface RichOption<T extends string> {
  value: T;
  label: string;
  sublabel?: string;
  media?: ReactNode;
  trailing?: ReactNode;
}

interface RichPopoverSelectProps<T extends string> {
  ariaLabel: string;
  value: T;
  options: RichOption<T>[];
  disabled?: boolean;
  searchable?: boolean;
  triggerContent: ReactNode;
  triggerClassName?: string;
  panelClassName?: string;
  onChange: (value: T) => void;
  onHoverOption?: (value: T | null) => void;
}

export function RichPopoverSelect<T extends string>({
  ariaLabel,
  value,
  options,
  disabled = false,
  searchable = false,
  triggerContent,
  triggerClassName = "",
  panelClassName = "w-72",
  onChange,
  onHoverOption,
}: RichPopoverSelectProps<T>) {
  const popoverId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");

  const visibleOptions = searchable && query.trim()
    ? options.filter(
        (o) =>
          o.label.toLowerCase().includes(query.trim().toLowerCase()) ||
          o.sublabel?.toLowerCase().includes(query.trim().toLowerCase())
      )
    : options;

  function handleSelect(nextValue: T) {
    onChange(nextValue);
    onHoverOption?.(null);
    setQuery("");
    popoverRef.current?.hidePopover?.();
  }

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        popoverTarget={popoverId}
        aria-label={ariaLabel}
        className={`w-full flex items-center justify-between gap-2 text-left rounded-sm border border-border bg-surface transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
          disabled
            ? "opacity-50 cursor-not-allowed"
            : "cursor-pointer hover:border-muted active:scale-[0.99]"
        } ${triggerClassName}`}
      >
        <div className="min-w-0 flex-1">{triggerContent}</div>
        <ChevronDown className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
      </button>

      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        onToggle={(e) => {
          const ev = e.nativeEvent as ToggleEvent;
          if (ev.newState === "closed") {
            onHoverOption?.(null);
            setQuery("");
          }
        }}
        className={`stw-popover stw-anchored ${panelClassName}`}
      >
        {searchable ? (
          <div className="p-2 border-b border-border bg-surface-muted">
            <input
              type="search"
              placeholder="Filter..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full px-2.5 py-1 text-xs bg-surface border border-border rounded-sm text-foreground focus-visible:outline-2 focus-visible:outline-primary"
            />
          </div>
        ) : null}

        <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5">
          {visibleOptions.length === 0 ? (
            <div className="px-2.5 py-3 text-xs text-muted">No matches found.</div>
          ) : (
            visibleOptions.map((opt) => {
              const selected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  onMouseEnter={() => onHoverOption?.(opt.value)}
                  onMouseLeave={() => onHoverOption?.(null)}
                  onFocus={() => onHoverOption?.(opt.value)}
                  onBlur={() => onHoverOption?.(null)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-sm text-left transition-colors cursor-pointer ${
                    selected
                      ? "bg-surface-muted text-foreground"
                      : "hover:bg-surface-muted/70 text-foreground"
                  }`}
                >
                  {opt.media ? <div className="shrink-0">{opt.media}</div> : null}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold truncate">{opt.label}</div>
                    {opt.sublabel ? (
                      <div className="text-[11px] text-muted truncate">{opt.sublabel}</div>
                    ) : null}
                  </div>
                  {opt.trailing ? <div className="shrink-0">{opt.trailing}</div> : null}
                  {selected ? (
                    <Check className="w-3.5 h-3.5 text-foreground shrink-0" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
