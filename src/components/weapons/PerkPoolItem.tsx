"use client";

import { Tooltip } from "@/components/ui/Tooltip";
import { PERK_LABELS, PERK_VALUES, type PerkRarity, type PerkStatType } from "@/lib/stw";

const RARITIES: PerkRarity[] = ["common", "uncommon", "rare", "epic", "legendary"];

const RARITY_COLOR: Record<PerkRarity, string> = {
  common: "text-rarity-common",
  uncommon: "text-rarity-uncommon",
  rare: "text-rarity-rare",
  epic: "text-rarity-epic",
  legendary: "text-rarity-legendary",
};

const PERK_DESCRIPTIONS: Record<PerkStatType, string> = {
  damage: "Base weapon damage dealt",
  crit_rating: "Critical Rating (diminishing returns to Crit Chance)",
  crit_damage: "Critical Hit Damage bonus",
  fire_rate: "Fire Rate",
  attack_speed: "Melee Attack Speed",
  reload_speed: "Reload Speed",
  magazine_size: "Magazine Size",
  headshot_damage: "Headshot Damage bonus (additive with Crit Damage)",
  impact: "Impact & Knockback",
  durability: "Weapon Durability",
  heavy_attack_efficiency: "Heavy Attack Energy Efficiency",
  stability: "Weapon Stability (reduces recoil)",
  life_leech: "Life Leech on melee hit",
  armor: "Armor rating while weapon is equipped",
  movement_speed: "Movement Speed while weapon is equipped",
  cooling_rate: "Overheat Cooling Rate",
  heat_capacity: "Weapon Heat Capacity before overheating",
  element_physical: "Physical Damage (50% vs elemental husks)",
  element_energy: "Energy Damage (75% vs all elemental husks)",
  element_fire: "Fire Damage (100% vs Nature, 67% vs Fire, 25% vs Water)",
  element_water: "Water Damage (100% vs Fire, 67% vs Water, 25% vs Nature)",
  element_nature: "Nature Damage (100% vs Water, 67% vs Nature, 25% vs Fire)",
  conditional_afflicted: "Damage to Afflicted targets",
  conditional_snared: "Damage to Snared/Slowed targets",
  conditional_stunned: "Damage to Stunned, Staggered, or Knocked Down targets",
  conditional_dancing: "Damage to Dancing targets",
  conditional_mist_monsters: "Damage to Mist Monsters & Bosses",
  sparkburst_reload: "Reloading drains 12.5% HP and triggers an AoE Spark Burst on the next hit (scales with missing HP, Tech, and Crit)",
  sparkburst_kill: "Elimination streak drains HP and triggers an AoE Spark Burst (scales with missing HP, Tech, and Crit)",
  sparkburst_impact: "Stunning or knocking back an enemy drains HP and triggers an AoE Spark Burst",
  sparkburst_headshot: "After 5 headshots, drains HP and triggers an AoE Spark Burst",
  sparkburst_hitstreak: "After 4 melee hits, drains HP and triggers an AoE Spark Burst",
  ranged_dmg_vs_nature: "Ranged hits deal +44% bonus damage against Nature elemental enemies",
  melee_dmg_vs_nature: "Melee hits deal +44% bonus damage against Nature elemental enemies",
  stormking_special: "Mythic Storm King signature weapon perk",
  hunters_mark: "Fully drawn arrow marks target, increasing all damage taken by +20% for 10s",
  lovestruck_stun: "Fully drawn arrow stuns target for 10s (breaks on damage)",
  curse_mark: "ADS marks up to 8 targets; releasing fires homing projectiles",
  auto_reload: "Reloads 2 rounds per second automatically when not firing",
};

function formatPerkValue(type: PerkStatType, rarity: PerkRarity): string {
  const val = PERK_VALUES[type][rarity];
  if (val === 0) return "Unique";
  if (type === "crit_rating" || type === "armor") return `+${val}`;
  const pct = Math.round(val * 1000) / 10;
  return `+${pct}%`;
}

export function PerkPoolItem({
  type,
  isSelected,
  isOptimal,
  disabled = false,
  onSelect,
}: {
  type: PerkStatType;
  isSelected: boolean;
  isOptimal: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}) {
  const tooltipContent = (
    <span className="block space-y-1">
      <span className="block text-foreground font-medium">
        {PERK_DESCRIPTIONS[type]}
        {isOptimal ? " (Optimal)" : ""}
      </span>
      <span className="block tabular-nums">
        {RARITIES.map((rarity, idx) => (
          <span key={rarity}>
            <span className={RARITY_COLOR[rarity]}>{formatPerkValue(type, rarity)}</span>
            {idx < RARITIES.length - 1 ? <span className="text-muted"> / </span> : null}
          </span>
        ))}
      </span>
    </span>
  );

  return (
    <Tooltip content={tooltipContent}>
      <button
        type="button"
        disabled={disabled}
        onClick={onSelect}
        aria-pressed={isSelected}
        className={`text-sm transition-colors ${
          disabled ? "cursor-not-allowed" : "cursor-pointer"
        } ${
          isSelected
            ? "text-foreground font-medium"
            : "text-muted hover:text-foreground/80"
        }`}
      >
        {PERK_LABELS[type]}
      </button>
    </Tooltip>
  );
}

export function SixthPerkPoolItem({
  label,
  description,
  isSelected,
  isOptimal,
  disabled = false,
  onSelect,
}: {
  label: string;
  description: string;
  isSelected: boolean;
  isOptimal: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}) {
  return (
    <Tooltip
      content={
        <span className="block space-y-1">
          <span className="block font-medium text-foreground">
            {label}
            {isOptimal ? " (Optimal)" : ""}
          </span>
          <span className="block text-muted leading-relaxed">{description}</span>
        </span>
      }
    >
      <button
        type="button"
        disabled={disabled}
        onClick={onSelect}
        aria-pressed={isSelected}
        className={`text-sm transition-colors ${
          disabled ? "cursor-not-allowed" : "cursor-pointer"
        } ${
          isSelected
            ? "text-foreground font-medium"
            : "text-muted hover:text-foreground/80"
        }`}
      >
        {label}
      </button>
    </Tooltip>
  );
}
