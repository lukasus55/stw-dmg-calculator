"use client";

import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";

interface CollapsibleSectionProps {
  title: string;
  summary?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export function CollapsibleSection({
  title,
  summary,
  defaultOpen = false,
  children,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="border border-border rounded-sm bg-surface overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left bg-surface hover:bg-surface-muted transition-colors cursor-pointer"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-header font-bold text-sm text-foreground">
            {title}
          </span>
          {summary ? (
            <span className="text-xs text-muted font-mono tabular-nums">
              {summary}
            </span>
          ) : null}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-muted shrink-0 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>
      {open ? <div className="border-t border-border">{children}</div> : null}
    </section>
  );
}
