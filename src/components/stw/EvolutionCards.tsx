"use client";

import { GameAssetImage } from "@/components/ui/GameAssetImage";
import type { EvolutionPath } from "@/lib/stw";

interface EvolutionCardsProps {
  level: number;
  supportsCrystal: boolean;
  value: EvolutionPath;
  oreIconSrc: string | null;
  crystalIconSrc: string | null;
  onChange: (path: EvolutionPath) => void;
  onHover?: (path: EvolutionPath | null) => void;
}

export function EvolutionCards({
  level,
  supportsCrystal,
  value,
  oreIconSrc,
  crystalIconSrc,
  onChange,
  onHover,
}: EvolutionCardsProps) {
  const isTier5 = level >= 41;
  const crystalLocked = !supportsCrystal || level < 34;
  const oreName = isTier5 ? "Brightcore Ore" : "Obsidian Ore";
  const crystalName = isTier5 ? "Sunbeam Crystal" : "Shadowshard Crystal";

  return (
    <div className="space-y-1.5">
      <div className="text-xs font-bold text-foreground">
        Evolution Material (Tier 4/5)
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            onChange("ore");
            onHover?.(null);
          }}
          onMouseEnter={() => onHover?.("ore")}
          onMouseLeave={() => onHover?.(null)}
          onFocus={() => onHover?.("ore")}
          onBlur={() => onHover?.(null)}
          className={`p-2.5 rounded-sm border text-left flex items-start gap-2.5 transition-all cursor-pointer active:scale-[0.99] ${
            value === "ore"
              ? "bg-surface border-primary ring-1 ring-primary"
              : "bg-surface-muted border-border hover:border-muted"
          }`}
        >
          <GameAssetImage src={oreIconSrc} alt={oreName} size={36} />
          <div className="min-w-0">
            <div className="text-xs font-bold text-foreground truncate">
              {oreName}
            </div>
            <div className="text-[11px] font-mono text-muted mt-0.5">
              100% FR · 100% Dur
            </div>
          </div>
        </button>

        <button
          type="button"
          disabled={crystalLocked}
          onClick={() => {
            onChange("crystal");
            onHover?.(null);
          }}
          onMouseEnter={() => !crystalLocked && onHover?.("crystal")}
          onMouseLeave={() => onHover?.(null)}
          onFocus={() => !crystalLocked && onHover?.("crystal")}
          onBlur={() => onHover?.(null)}
          className={`p-2.5 rounded-sm border text-left flex items-start gap-2.5 transition-all ${
            crystalLocked
              ? "opacity-45 cursor-not-allowed bg-surface-muted border-border"
              : value === "crystal"
              ? "bg-surface border-primary ring-1 ring-primary cursor-pointer active:scale-[0.99]"
              : "bg-surface-muted border-border hover:border-muted cursor-pointer active:scale-[0.99]"
          }`}
        >
          <GameAssetImage src={crystalIconSrc} alt={crystalName} size={36} />
          <div className="min-w-0">
            <div className="text-xs font-bold text-foreground truncate">
              {crystalName}
            </div>
            <div className="text-[11px] font-mono mt-0.5 space-x-1">
              {crystalLocked ? (
                <span className="text-muted">
                  {!supportsCrystal ? "Ore only" : "Unlocks Lvl 34"}
                </span>
              ) : (
                <>
                  <span className="text-positive font-bold">+20%</span>
                  <span className="text-negative">-10% FR</span>
                </>
              )}
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}
