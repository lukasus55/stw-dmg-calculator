"use client";

import { useRef, useState, type ReactNode } from "react";

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  interactive?: boolean;
  className?: string;
}

export function Tooltip({
  content,
  children,
  interactive = false,
  className = "",
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleOpen = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpen(true);
  };

  const handleClose = () => {
    if (interactive) {
      closeTimer.current = setTimeout(() => setOpen(false), 120);
    } else {
      setOpen(false);
    }
  };

  return (
    <span
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
      onFocus={handleOpen}
      onBlur={handleClose}
    >
      <span
        tabIndex={0}
        className="cursor-help focus-visible:outline-1 focus-visible:outline-primary"
      >
        {children}
      </span>
      {open ? (
        <span
          role="tooltip"
          onMouseEnter={interactive ? handleOpen : undefined}
          onMouseLeave={interactive ? handleClose : undefined}
          className={`${
            interactive ? "pointer-events-auto" : "pointer-events-none"
          } absolute bottom-full left-1/2 -translate-x-1/2 pb-2 z-30 w-max max-w-xs`}
        >
          <span className="block border border-border bg-surface-muted px-3 py-2 text-xs text-foreground shadow-lg">
            {content}
          </span>
        </span>
      ) : null}
    </span>
  );
}
