/**
 * Core TypeScript types for Fortnite: Save the World weapon data and damage calculations.
 */

export type WeaponCategory = "ranged" | "melee";

export type WeaponSubClass =
  | "assault"
  | "smg"
  | "shotgun"
  | "pistol"
  | "sniper"
  | "bow"
  | "launcher"
  | "sword"
  | "scythe"
  | "axe"
  | "hardware"
  | "spear"
  | "club";

export type AmmoType = "light" | "medium" | "heavy" | "shells" | "energy" | "rockets" | "none";

export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary" | "mythic";

export type EvolutionPath = "ore" | "crystal";

export type ElementType = "physical" | "energy" | "fire" | "water" | "nature";

export type HuskElement = "physical" | "fire" | "water" | "nature";

export type PerkRarity = "common" | "uncommon" | "rare" | "epic" | "legendary";

export type PerkStatType =
  | "damage"
  | "crit_rating"
  | "crit_damage"
  | "fire_rate"
  | "attack_speed"
  | "reload_speed"
  | "magazine_size"
  | "headshot_damage"
  | "impact"
  | "durability"
  | "heavy_attack_efficiency"
  | "stability"
  | "life_leech"
  | "armor"
  | "movement_speed"
  | "cooling_rate"
  | "heat_capacity"
  | "element_physical"
  | "element_energy"
  | "element_fire"
  | "element_water"
  | "element_nature"
  | "conditional_afflicted"
  | "conditional_snared"
  | "conditional_stunned"
  | "conditional_dancing"
  | "conditional_mist_monsters"
  | "sparkburst_reload"
  | "sparkburst_kill"
  | "sparkburst_impact"
  | "sparkburst_headshot"
  | "sparkburst_hitstreak"
  | "ranged_dmg_vs_nature"
  | "melee_dmg_vs_nature"
  | "stormking_special"
  | "hunters_mark"
  | "lovestruck_stun"
  | "curse_mark"
  | "auto_reload";

export type SixthPerkType =
  | "affliction"
  | "snare"
  | "headshot_explosion"
  | "crit_explosion"
  | "chain_lightning"
  | "standing_still_damage"
  | "standing_still_mist"
  | "standing_still_shield"
  | "stack_crit_rating"
  | "stack_damage"
  | "stack_fire_rate"
  | "headshot_streak_damage"
  | "reload_explosion"
  | "reload_damage"
  | "impact_break_damage"
  | "aoe_nova"
  | "freeze"
  | "dance"
  | "shield_regen"
  | "execute"
  | "missing_health_damage"
  | "elemental_bonus"
  | "special"
  | "none";

export interface PerkChoice {
  type: PerkStatType;
  label: string;
}

export interface SixthPerkOption {
  type: SixthPerkType;
  label: string;
  description: string;
}

export interface WeaponBaseStats {
  /** Internal level 1 base damage before level, evolution, or FORT scaling. */
  baseDamage: number;
  /** Base critical hit chance as a decimal (e.g. 0.10 for 10%). */
  baseCritChance: number;
  /** Base critical hit damage bonus as a decimal (e.g. 0.50 for +50%, 0.75 for +75%). */
  baseCritDamage: number;
  /** Shots or swings per second. */
  fireRate: number;
  /** Magazine capacity, or null for melee weapons. */
  magazineSize: number | null;
  /** Reload duration in seconds, or null for melee weapons. */
  reloadTime: number | null;
  /** Headshot multiplier (e.g. 1.5 for 1.5x), or null if weapon cannot headshot (e.g. melee/launchers). */
  headshotMultiplier: number | null;
  /** Base impact at level 1. */
  baseImpact: number;
  /** Base durability before evolution modifiers. */
  baseDurability: number;
  /** Pellets or projectiles fired per shot (default 1). */
  bulletsPerCartridge?: number;
  /** Durability consumed per shot or swing. */
  durabilityPerUse?: number;
  /** Base hipfire spread (ranged weapons). */
  spread?: number;
  /** Damage falloff values at point-blank, mid, and long range. */
  rangeDamage?: {
    pb: number;
    mid: number;
    long: number;
  };
}

export interface CraftingMaterialCost {
  name: string;
  amount: number;
}

export interface RarityVariantData {
  name: string;
  iconPath?: string | null;
  baseDamage: number;
  baseImpact: number;
}

export interface WeaponSchematic {
  id: string;
  slug: string;
  name: string;
  category: WeaponCategory;
  subClass: WeaponSubClass;
  set: string;
  ammoType: AmmoType;
  /** Available rarities for this schematic. */
  rarities: Rarity[];
  /** Per-rarity overrides (exact FModel stats, name, and icon when appearance/name changes). */
  rarityVariants?: Partial<Record<Rarity, RarityVariantData>>;
  /** Native locked element if the weapon cannot change elements (e.g. Xenon Bow = energy). */
  lockedElement?: ElementType;
  /** Whether the weapon supports Crystal (Shadowshard/Sunbeam) evolution at Tier 4+. */
  supportsCrystalEvolution: boolean;
  /** Local icon path under /public/images/weapons/ or null if using category fallback. */
  iconPath: string | null;
  description: string;
  baseStats: WeaponBaseStats;
  /** Valid perk choices per slot (slots 1-5). */
  perkPools: [PerkStatType[], PerkStatType[], PerkStatType[], PerkStatType[], PerkStatType[]];
  /** Available 6th perks for Legendary/Mythic tier. */
  sixthPerks: SixthPerkOption[];
  craftingCostTier5: CraftingMaterialCost[];
  dataStatus: "verified" | "estimated";
}

export interface SelectedPerk {
  type: PerkStatType;
  rarity: PerkRarity;
}

export interface CalculationInput {
  rarity: Rarity;
  /** Schematic level: 1-50 normal, or 52/54/56/58/60 with 1-5 Weapon Superchargers. */
  level: number;
  /** Evolution path at Tier 4+ (level >= 34). Ignored for levels below 34 or launchers. */
  evolution: EvolutionPath;
  /** Selected perks for slots 1-5 (filtered by rarity/unlocked slots). */
  perks: SelectedPerk[];
  /** Selected 6th perk (active on Legendary/Mythic). */
  sixthPerk: SixthPerkType;
  /** Whether to include player F.O.R.T. stats (Offense/Tech/HAD). False = pure schematic stats. */
  includeFortStats?: boolean;
  /** Player's F.O.R.T. Offense stat. */
  offense: number;
  /** Player's F.O.R.T. Tech stat (used for 6th perk effects like Affliction). */
  tech: number;
  /** Hero Ability Damage (HAD) percentage (e.g. 100 = 100%, used for 6th perk effects). */
  heroAbilityDamage: number;
  /** Target husk element. */
  targetElement: HuskElement;
  /** Whether target is a Mist Monster / Boss (activates conditional_mist_monsters). */
  targetIsMistMonster: boolean;
  /** Assumed headshot rate (0.0 to 1.0) for average damage & DPS calculations. */
  headshotRate: number;
}

export interface HitDamageBreakdown {
  bodyShot: number;
  critBodyShot: number;
  headshot: number | null;
  critHeadshot: number | null;
  averageHit: number;
  burstDps: number;
  sustainedDps: number;
}

export interface AfflictionBreakdown {
  active: boolean;
  tickDamage: number;
  critTickDamage: number;
  averageTickDamage: number;
  totalSixSecondDamage: number;
  dpsContribution: number;
}

export interface ElementalEffectivenessRow {
  targetElement: HuskElement;
  multiplier: number;
  averageHit: number;
  sustainedDps: number;
}

export interface DamageComposition {
  /** Base weapon hit (Level/Rarity/Evolution/Offense * Elemental) without perks/crit/HS. */
  basePerHit: number;
  /** Extra damage per hit contributed by additive damage & element perks. */
  perksPerHit: number;
  /** Extra average damage per hit contributed by Critical Hits. */
  critPerHit: number;
  /** Extra average damage per hit contributed by Headshots. */
  headshotPerHit: number;
  /** Average Affliction DoT DPS (damage per second), if active. */
  afflictionDps: number;
}

export interface CalculationResult {
  effectivePowerLevel: number;
  effectiveFireRate: number;
  effectiveMagazineSize: number | null;
  effectiveReloadTime: number | null;
  effectiveDurability: number;
  totalCritRating: number;
  addedCritChance: number;
  totalCritChance: number;
  totalCritDamage: number;
  weaponElement: ElementType;
  elementalMultiplier: number;
  /** Hit #1 before weapon's own 6th perk status (e.g. Affliction/Snare) is applied to target. */
  firstHit: HitDamageBreakdown;
  /** Hit #2+ after weapon's 6th perk status activates matching conditional perks. */
  subsequentHits: HitDamageBreakdown;
  /** True if subsequent hits gain extra damage from a 6th-perk + conditional-perk combo. */
  hasConditionalCombo: boolean;
  affliction: AfflictionBreakdown;
  composition: DamageComposition;
  elementalMatrix: ElementalEffectivenessRow[];
}
