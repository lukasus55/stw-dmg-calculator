"use client";

import { HelpCircle } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

interface ToggletipProps {
  label: string;
  content: string;
}

export function Toggletip({ label, content }: ToggletipProps) {
  const popoverId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const el = popoverRef.current;
    if (!el) return;

    // Fallback: switch unsupported popover="hint" to "auto" so Safari/older browsers can dismiss cleanly.
    const onBeforeToggle = (e: Event) => {
      const toggleEvent = e as ToggleEvent;
      if (toggleEvent.newState === "open" && el.popover !== "hint") {
        el.setAttribute("popover", "auto");
      }
    };

    const onToggle = (e: Event) => {
      const toggleEvent = e as ToggleEvent;
      setExpanded(toggleEvent.newState === "open");
    };

    el.addEventListener("beforetoggle", onBeforeToggle);
    el.addEventListener("toggle", onToggle);
    return () => {
      el.removeEventListener("beforetoggle", onBeforeToggle);
      el.removeEventListener("toggle", onToggle);
    };
  }, []);

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        popoverTarget={popoverId}
        popoverTargetAction="show"
        aria-label={label}
        aria-expanded={expanded}
        className="inline-flex items-center justify-center w-4 h-4 rounded-full text-muted hover:text-foreground transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
      <div
        ref={popoverRef}
        id={popoverId}
        role="tooltip"
        popover="hint"
        className="stw-popover stw-anchored max-w-xs p-3 text-xs leading-relaxed text-foreground"
      >
        {content}
      </div>
    </span>
  );
}
