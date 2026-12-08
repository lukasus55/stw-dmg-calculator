"use client";

import { AlertTriangle, Link2 } from "lucide-react";
import { SixthPerkIcon } from "@/components/stw/PerkIcon";
import { Badge } from "@/components/ui/Badge";
import type { SelectedPerk, SixthPerkOption, SixthPerkType } from "@/lib/stw";

interface SixthPerkSelectorProps {
  options: SixthPerkOption[];
  value: SixthPerkType;
  slot5Perk?: SelectedPerk;
  locked: boolean;
  onChange: (type: SixthPerkType) => void;
  onHover?: (type: SixthPerkType | null) => void;
}

export function SixthPerkSelector({
  options,
  value,
  slot5Perk,
  locked,
  onChange,
  onHover,
}: SixthPerkSelectorProps) {
  const activeOption = options.find((o) => o.type === value);
  const slot5Type = slot5Perk?.type;

  const isSynergyMatch =
    !locked &&
    ((slot5Type === "conditional_afflicted" && value === "affliction") ||
      (slot5Type === "conditional_snared" && value === "snare"));

  const isSynergyMismatch =
    !locked &&
    ((slot5Type === "conditional_afflicted" && value !== "affliction") ||
      (slot5Type === "conditional_snared" && value !== "snare"));

  return (
    <div className={`space-y-2 pt-2 border-t border-border ${locked ? "opacity-50" : ""}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-foreground">
          6th Perk (Core){locked ? " — Requires Legendary+" : ""}
        </span>
        {isSynergyMatch ? (
          <Badge tone="uncommon" className="gap-1">
            <Link2 className="w-3 h-3" aria-hidden="true" />
            <span>Slot 5 Combo Active</span>
          </Badge>
        ) : null}
        {isSynergyMismatch ? (
          <Badge tone="fire" className="gap-1">
            <AlertTriangle className="w-3 h-3" aria-hidden="true" />
            <span>Slot 5 Mismatch</span>
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = opt.type === value;
          return (
            <button
              key={opt.type}
              type="button"
              disabled={locked}
              onClick={() => {
                onChange(opt.type);
                onHover?.(null);
              }}
              onMouseEnter={() => !locked && onHover?.(opt.type)}
              onMouseLeave={() => onHover?.(null)}
              onFocus={() => !locked && onHover?.(opt.type)}
              onBlur={() => onHover?.(null)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-sm border transition-all ${
                locked ? "cursor-not-allowed" : "cursor-pointer active:scale-[0.98]"
              } ${
                active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-surface-muted text-foreground border-border hover:border-muted"
              }`}
            >
              <SixthPerkIcon
                type={opt.type}
                className={`w-3.5 h-3.5 ${active ? "text-primary-foreground" : "text-foreground"}`}
              />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {activeOption ? (
        <p className="text-[11px] text-muted">{activeOption.description}</p>
      ) : null}
    </div>
  );
}
