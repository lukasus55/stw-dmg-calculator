import type {
  ElementType,
  HuskElement,
  PerkRarity,
  PerkStatType,
  Rarity,
} from "./types.ts";

/**
 * Elemental damage multiplier matrix: [WeaponElement][TargetHuskElement].
 * Water > Fire > Nature > Water.
 * Same element = 67%, Weak element = 25%, Energy = 75% vs elemental, Physical = 50% vs elemental.
 */
export const ELEMENTAL_MATRIX: Record<ElementType, Record<HuskElement, number>> = {
  physical: {
    physical: 1.0,
    fire: 0.5,
    water: 0.5,
    nature: 0.5,
  },
  energy: {
    physical: 1.0,
    fire: 0.75,
    water: 0.75,
    nature: 0.75,
  },
  fire: {
    physical: 1.0,
    fire: 0.67,
    water: 0.25,
    nature: 1.0,
  },
  water: {
    physical: 1.0,
    fire: 1.0,
    water: 0.67,
    nature: 0.25,
  },
  nature: {
    physical: 1.0,
    fire: 0.25,
    water: 1.0,
    nature: 0.67,
  },
};

/**
 * Standard STW perk values by rarity (Common -> Legendary).
 * Values are decimals for percentage stats (e.g. 0.30 = +30%) or flat numbers for Crit Rating.
 */
export const PERK_VALUES: Record<PerkStatType, Record<PerkRarity, number>> = {
  damage: {
    common: 0.1,
    uncommon: 0.15,
    rare: 0.2,
    epic: 0.25,
    legendary: 0.3,
  },
  crit_rating: {
    common: 10,
    uncommon: 15,
    rare: 20,
    epic: 25,
    legendary: 30,
  },
  crit_damage: {
    common: 0.45,
    uncommon: 0.675,
    rare: 0.9,
    epic: 1.125,
    legendary: 1.35,
  },
  fire_rate: {
    common: 0.14,
    uncommon: 0.21,
    rare: 0.28,
    epic: 0.35,
    legendary: 0.42,
  },
  attack_speed: {
    common: 0.1,
    uncommon: 0.15,
    rare: 0.2,
    epic: 0.25,
    legendary: 0.3,
  },
  reload_speed: {
    common: 0.25,
    uncommon: 0.375,
    rare: 0.5,
    epic: 0.625,
    legendary: 0.75,
  },
  magazine_size: {
    common: 0.25,
    uncommon: 0.375,
    rare: 0.5,
    epic: 0.625,
    legendary: 0.75,
  },
  headshot_damage: {
    common: 0.13,
    uncommon: 0.2,
    rare: 0.27,
    epic: 0.33,
    legendary: 0.4,
  },
  impact: {
    common: 0.15,
    uncommon: 0.225,
    rare: 0.3,
    epic: 0.375,
    legendary: 0.45,
  },
  durability: {
    common: 0.14,
    uncommon: 0.21,
    rare: 0.28,
    epic: 0.35,
    legendary: 0.42,
  },
  heavy_attack_efficiency: {
    common: 0.4,
    uncommon: 0.6,
    rare: 0.8,
    epic: 1.0,
    legendary: 1.2,
  },
  element_physical: {
    common: 0.2,
    uncommon: 0.26,
    rare: 0.32,
    epic: 0.38,
    legendary: 0.44,
  },
  element_energy: {
    common: 0.05,
    uncommon: 0.08,
    rare: 0.12,
    epic: 0.16,
    legendary: 0.2,
  },
  element_fire: {
    common: 0.05,
    uncommon: 0.08,
    rare: 0.12,
    epic: 0.16,
    legendary: 0.2,
  },
  element_water: {
    common: 0.05,
    uncommon: 0.08,
    rare: 0.12,
    epic: 0.16,
    legendary: 0.2,
  },
  element_nature: {
    common: 0.05,
    uncommon: 0.08,
    rare: 0.12,
    epic: 0.16,
    legendary: 0.2,
  },
  conditional_afflicted: {
    common: 0.15,
    uncommon: 0.225,
    rare: 0.3,
    epic: 0.375,
    legendary: 0.45,
  },
  conditional_snared: {
    common: 0.15,
    uncommon: 0.225,
    rare: 0.3,
    epic: 0.375,
    legendary: 0.45,
  },
  conditional_stunned: {
    common: 0.15,
    uncommon: 0.225,
    rare: 0.3,
    epic: 0.375,
    legendary: 0.45,
  },
  conditional_dancing: {
    common: 0.15,
    uncommon: 0.225,
    rare: 0.3,
    epic: 0.375,
    legendary: 0.45,
  },
  conditional_mist_monsters: {
    common: 0.12,
    uncommon: 0.18,
    rare: 0.24,
    epic: 0.3,
    legendary: 0.36,
  },
  stability: {
    common: 0.1,
    uncommon: 0.15,
    rare: 0.2,
    epic: 0.25,
    legendary: 0.3,
  },
  life_leech: {
    common: 0.018,
    uncommon: 0.027,
    rare: 0.036,
    epic: 0.045,
    legendary: 0.054,
  },
  armor: {
    common: 10,
    uncommon: 15,
    rare: 20,
    epic: 30,
    legendary: 40,
  },
  movement_speed: {
    common: 0.04,
    uncommon: 0.06,
    rare: 0.08,
    epic: 0.11,
    legendary: 0.14,
  },
  cooling_rate: {
    common: 0.15,
    uncommon: 0.225,
    rare: 0.3,
    epic: 0.375,
    legendary: 0.45,
  },
  heat_capacity: {
    common: 0.15,
    uncommon: 0.225,
    rare: 0.3,
    epic: 0.375,
    legendary: 0.45,
  },
  sparkburst_reload: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
  sparkburst_kill: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
  sparkburst_impact: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
  sparkburst_headshot: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
  sparkburst_hitstreak: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
  ranged_dmg_vs_nature: { common: 0.44, uncommon: 0.44, rare: 0.44, epic: 0.44, legendary: 0.44 },
  melee_dmg_vs_nature: { common: 0.44, uncommon: 0.44, rare: 0.44, epic: 0.44, legendary: 0.44 },
  stormking_special: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
  hunters_mark: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
  lovestruck_stun: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
  curse_mark: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
  auto_reload: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 },
};

export const PERK_LABELS: Record<PerkStatType, string> = {
  damage: "Damage",
  crit_rating: "Critical Rating",
  crit_damage: "Critical Damage",
  fire_rate: "Fire Rate",
  attack_speed: "Attack Speed",
  reload_speed: "Reload Speed",
  magazine_size: "Magazine Size",
  headshot_damage: "Headshot Damage",
  impact: "Impact",
  durability: "Durability",
  heavy_attack_efficiency: "Heavy Attack Energy Efficiency",
  stability: "Weapon Stability",
  life_leech: "Life Leech",
  armor: "Armor",
  movement_speed: "Movement Speed",
  cooling_rate: "Cooling Rate",
  heat_capacity: "Heat Capacity",
  element_physical: "Element: Physical",
  element_energy: "Element: Energy",
  element_fire: "Element: Fire",
  element_water: "Element: Water",
  element_nature: "Element: Nature",
  conditional_afflicted: "Damage to Afflicted Targets",
  conditional_snared: "Damage to Snared/Slowed Targets",
  conditional_stunned: "Damage to Stunned/Staggered Targets",
  conditional_dancing: "Damage to Dancing Targets",
  conditional_mist_monsters: "Damage to Mist Monsters & Bosses",
  sparkburst_reload: "Reload Spark Burst",
  sparkburst_kill: "Elimination Streak Spark Burst",
  sparkburst_impact: "Impact Break Spark Burst",
  sparkburst_headshot: "Headshot Spark Burst",
  sparkburst_hitstreak: "Hit Streak Spark Burst",
  ranged_dmg_vs_nature: "Ranged Damage vs Nature",
  melee_dmg_vs_nature: "Melee Damage vs Nature",
  stormking_special: "Mythic Storm King Perk",
  hunters_mark: "Hunter's Mark",
  lovestruck_stun: "Lovestruck Stun",
  curse_mark: "Curse Mark",
  auto_reload: "Auto Reload",
};

/**
 * Crystal (Shadowshard / Sunbeam) evolution modifiers compared to Ore (Obsidian / Brightcore).
 */
export const CRYSTAL_EVOLUTION_MODS = {
  damageMultiplier: 1.2,
  fireRateMultiplier: 0.9,
  durabilityMultiplier: 0.8,
} as const;

/**
 * Approximate rarity scaling multipliers relative to Legendary (1.0) base stats.
 */
export const RARITY_STAT_MULTIPLIERS: Record<Rarity, number> = {
  common: 0.52,
  uncommon: 0.62,
  rare: 0.74,
  epic: 0.87,
  legendary: 1.0,
  mythic: 1.0,
};

/**
 * Number of unlocked standard perk slots (1-5) by schematic rarity.
 */
export const UNLOCKED_PERK_SLOTS_BY_RARITY: Record<Rarity, number> = {
  common: 1,
  uncommon: 2,
  rare: 3,
  epic: 4,
  legendary: 5,
  mythic: 5,
};

/**
 * Base unscaled Affliction damage per second (1 tick/sec for 6 seconds).
 */
export const AFFLICTION_BASE_DAMAGE = {
  ranged: 6,
  melee: 12,
  durationSeconds: 6,
} as const;
