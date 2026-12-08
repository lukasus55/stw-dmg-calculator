"use client";

import { useState } from "react";
import { GameAssetImage } from "@/components/ui/GameAssetImage";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { Toggletip } from "@/components/ui/Toggletip";

interface LevelSuperchargerControlProps {
  level: number;
  superchargerIconSrc: string | null;
  onChange: (level: number) => void;
  onHover?: (level: number | null) => void;
}

const STAR_TIERS = [
  { stars: 1, level: 10 },
  { stars: 2, level: 20 },
  { stars: 3, level: 30 },
  { stars: 4, level: 40 },
  { stars: 5, level: 50 },
];

export function LevelSuperchargerControl({
  level,
  superchargerIconSrc,
  onChange,
  onHover,
}: LevelSuperchargerControlProps) {
  const [showFineTune, setShowFineTune] = useState(false);
  const currentStars = Math.min(5, Math.max(1, Math.ceil(level / 10)));
  const currentSuperchargers = level > 50 ? Math.min(5, Math.floor((level - 50) / 2)) : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-foreground">
            Tier &amp; Superchargers
          </span>
          <Toggletip
            label="About weapon levels and Superchargers"
            content="Each level adds +5% base damage. Level 50 (5-Star, PL 130) is standard max. Up to 5 Weapon Superchargers push it to Level 60 (PL 144, ~+14.5% total damage)."
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFineTune((v) => !v)}
          className="text-[11px] font-bold text-muted hover:text-foreground underline cursor-pointer"
        >
          {showFineTune ? "Hide Lvl Slider" : `Lvl ${level}`}
        </button>
      </div>

      {/* 1-5 Star Tier Pills */}
      <div className="grid grid-cols-5 gap-1">
        {STAR_TIERS.map((tier) => {
          const active = currentStars === tier.stars && level <= 50;
          const highlighted = currentStars >= tier.stars;
          return (
            <button
              key={tier.stars}
              type="button"
              onClick={() => {
                onChange(tier.level);
                onHover?.(null);
              }}
              onMouseEnter={() => onHover?.(tier.level)}
              onMouseLeave={() => onHover?.(null)}
              className={`py-1.5 px-1 text-xs font-mono tabular-nums font-bold rounded-sm border transition-all cursor-pointer active:scale-[0.97] ${
                active
                  ? "bg-primary text-primary-foreground border-primary"
                  : highlighted
                  ? "bg-surface text-foreground border-border hover:border-muted"
                  : "bg-surface-muted text-muted border-border hover:text-foreground"
              }`}
            >
              {tier.stars}★
            </button>
          );
        })}
      </div>

      {/* Supercharger 1-5 Stepper */}
      <div className="flex items-center justify-between gap-3 p-2 border border-border rounded-sm bg-surface-muted">
        <div className="flex items-center gap-2 min-w-0">
          <GameAssetImage
            src={superchargerIconSrc}
            alt="Weapon Supercharger icon"
            size={24}
          />
          <span className="text-xs font-bold text-foreground truncate">
            Superchargers ({currentSuperchargers}/5)
          </span>
        </div>

        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((sc) => {
            const active = sc <= currentSuperchargers;
            const targetLevel = active && sc === currentSuperchargers ? 50 + (sc - 1) * 2 : 50 + sc * 2;
            return (
              <button
                key={sc}
                type="button"
                aria-label={`${sc} Weapon Supercharger${sc > 1 ? "s" : ""}`}
                aria-pressed={active}
                onClick={() => {
                  onChange(targetLevel);
                  onHover?.(null);
                }}
                onMouseEnter={() => onHover?.(targetLevel)}
                onMouseLeave={() => onHover?.(null)}
                className={`w-6 h-6 flex items-center justify-center rounded-sm border text-xs font-bold transition-all cursor-pointer active:scale-[0.95] ${
                  active
                    ? "bg-element-energy text-surface border-element-energy"
                    : "bg-surface text-muted border-border hover:border-muted"
                }`}
              >
                ★
              </button>
            );
          })}
        </div>
      </div>

      {showFineTune ? (
        <RangeSlider
          id="fine-tune-level"
          label="Exact Schematic Level"
          value={Math.min(50, level)}
          min={1}
          max={50}
          onChange={onChange}
        />
      ) : null}
    </div>
  );
}
