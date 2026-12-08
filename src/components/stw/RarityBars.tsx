"use client";

import type { Rarity } from "@/lib/stw";

interface RarityBarsProps {
  rarities: Rarity[];
  value: Rarity;
  onChange: (rarity: Rarity) => void;
  onHover?: (rarity: Rarity | null) => void;
}

const RARITY_BG: Record<Rarity, string> = {
  common: "bg-rarity-common",
  uncommon: "bg-rarity-uncommon",
  rare: "bg-rarity-rare",
  epic: "bg-rarity-epic",
  legendary: "bg-rarity-legendary",
  mythic: "bg-rarity-mythic",
};

export function RarityBars({
  rarities,
  value,
  onChange,
  onHover,
}: RarityBarsProps) {
  return (
    <div
      className="flex items-center gap-1 w-full"
      role="group"
      aria-label="Schematic rarity"
    >
      {rarities.map((rarity) => {
        const active = rarity === value;
        const label = `${rarity.charAt(0).toUpperCase()}${rarity.slice(1)} rarity`;
        return (
          <button
            key={rarity}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={active}
            onClick={() => {
              onChange(rarity);
              onHover?.(null);
            }}
            onMouseEnter={() => onHover?.(rarity)}
            onMouseLeave={() => onHover?.(null)}
            onFocus={() => onHover?.(rarity)}
            onBlur={() => onHover?.(null)}
            className={`flex-1 h-2 rounded-xs transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              RARITY_BG[rarity]
            } ${
              active
                ? "opacity-100 scale-y-110"
                : "opacity-30 hover:opacity-75 active:scale-[0.97]"
            }`}
          />
        );
      })}
    </div>
  );
}
