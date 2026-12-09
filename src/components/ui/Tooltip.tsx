"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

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
  const [placement, setPlacement] = useState<{
    vertical: "top" | "bottom";
    horizontal: "center" | "left" | "right";
  }>({ vertical: "top", horizontal: "center" });

  const containerRef = useRef<HTMLSpanElement>(null);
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

  useLayoutEffect(() => {
    if (!open || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const vertical = rect.top < 150 ? "bottom" : "top";
    let horizontal: "center" | "left" | "right" = "center";
    if (rect.right > window.innerWidth - 180) {
      horizontal = "right";
    } else if (rect.left < 180) {
      horizontal = "left";
    }
    setPlacement({ vertical, horizontal });
  }, [open]);

  const verticalClass =
    placement.vertical === "top" ? "bottom-full pb-2" : "top-full pt-2";
  const horizontalClass =
    placement.horizontal === "right"
      ? "right-0"
      : placement.horizontal === "left"
      ? "left-0"
      : "left-1/2 -translate-x-1/2";

  return (
    <span
      ref={containerRef}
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
          } absolute ${verticalClass} ${horizontalClass} z-50 w-max max-w-[min(20rem,calc(100vw-2rem))]`}
        >
          <span className="block border border-border bg-surface-muted px-3 py-2 text-xs text-foreground shadow-lg text-left">
            {content}
          </span>
        </span>
      ) : null}
    </span>
  );
}
