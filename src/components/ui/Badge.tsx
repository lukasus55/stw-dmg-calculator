import type { HTMLAttributes } from "react";

export type BadgeTone =
  | "neutral"
  | "common"
  | "uncommon"
  | "rare"
  | "epic"
  | "legendary"
  | "mythic"
  | "physical"
  | "energy"
  | "fire"
  | "water"
  | "nature";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-surface-muted text-foreground border-border",
  common: "bg-surface-muted text-rarity-common border-rarity-common/30",
  uncommon: "bg-surface-muted text-rarity-uncommon border-rarity-uncommon/30",
  rare: "bg-surface-muted text-rarity-rare border-rarity-rare/30",
  epic: "bg-surface-muted text-rarity-epic border-rarity-epic/30",
  legendary: "bg-surface-muted text-rarity-legendary border-rarity-legendary/30",
  mythic: "bg-surface-muted text-rarity-mythic border-rarity-mythic/30",
  physical: "bg-surface-muted text-element-physical border-element-physical/30",
  energy: "bg-surface-muted text-element-energy border-element-energy/30",
  fire: "bg-surface-muted text-element-fire border-element-fire/30",
  water: "bg-surface-muted text-element-water border-element-water/30",
  nature: "bg-surface-muted text-element-nature border-element-nature/30",
};

export function Badge({
  tone = "neutral",
  className = "",
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-bold border rounded-sm capitalize ${TONE_CLASSES[tone]} ${className}`}
      {...props}
    />
  );
}
