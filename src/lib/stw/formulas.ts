import {
  AFFLICTION_BASE_DAMAGE,
  CRYSTAL_EVOLUTION_MODS,
  ELEMENTAL_MATRIX,
  PERK_VALUES,
  RARITY_STAT_MULTIPLIERS,
  UNLOCKED_PERK_SLOTS_BY_RARITY,
} from "./constants.ts";
import type {
  AfflictionBreakdown,
  CalculationInput,
  CalculationResult,
  ElementalEffectivenessRow,
  ElementType,
  HitDamageBreakdown,
  HuskElement,
  Rarity,
  SelectedPerk,
  WeaponSchematic,
} from "./types.ts";

/**
 * Converts total Critical Rating into added Critical Chance (decimal 0..1)
 * using Fortnite STW's diminishing returns formula: (75 * CR) / (50 + CR).
 */
export function critRatingToCritChance(critRating: number): number {
  if (critRating <= 0) return 0;
  return (75 * critRating) / (50 + critRating) / 100;
}

/**
 * Computes the item level damage/impact multiplier: 1 + (level - 1) * 0.05.
 * Applies from Level 1 through Level 60 (5x Supercharged).
 */
export function getLevelMultiplier(level: number): number {
  const clampedLevel = Math.max(1, Math.min(60, level));
  return 1 + (clampedLevel - 1) * 0.05;
}

/**
 * Estimates schematic Power Level from rarity and level (1-60).
 */
export function getEffectivePowerLevel(rarity: Rarity, level: number): number {
  const clamped = Math.max(1, Math.min(60, level));
  // Legendary/Mythic standard PL anchors: Lvl 1=20, 10=34, 20=58, 30=82, 40=106, 50=130, 60=144.
  let basePl: number;
  if (clamped <= 10) {
    basePl = 20 + ((clamped - 1) / 9) * 14;
  } else if (clamped <= 50) {
    basePl = 34 + ((clamped - 10) / 40) * 96;
  } else {
    // Superchargers: +2 levels per supercharger = +3 PL (with Lvl 60 = 144).
    basePl = 130 + ((clamped - 50) / 10) * 14;
  }

  const rarityOffset: Record<Rarity, number> = {
    common: -25,
    uncommon: -20,
    rare: -15,
    epic: -8,
    legendary: 0,
    mythic: 0,
  };

  return Math.max(1, Math.round(basePl + rarityOffset[rarity]));
}

/**
 * Returns the elemental effectiveness multiplier for a weapon element vs a target husk element.
 */
export function getElementalMultiplier(
  weaponElement: ElementType,
  targetElement: HuskElement
): number {
  return ELEMENTAL_MATRIX[weaponElement][targetElement];
}

/**
 * Resolves the active weapon element from lockedElement or selected element perks.
 */
export function resolveWeaponElement(
  activePerks: SelectedPerk[],
  lockedElement?: ElementType
): ElementType {
  if (lockedElement) return lockedElement;

  for (const perk of activePerks) {
    if (perk.type === "element_fire") return "fire";
    if (perk.type === "element_water") return "water";
    if (perk.type === "element_nature") return "nature";
    if (perk.type === "element_energy") return "energy";
    if (perk.type === "element_physical") return "physical";
  }

  return "physical";
}

function getActivePerks(perks: SelectedPerk[], rarity: Rarity): SelectedPerk[] {
  const maxSlots = UNLOCKED_PERK_SLOTS_BY_RARITY[rarity];
  return perks.slice(0, maxSlots);
}

function sumPerkStat(
  perks: SelectedPerk[],
  predicate: (type: SelectedPerk["type"]) => boolean
): number {
  let total = 0;
  for (const perk of perks) {
    if (predicate(perk.type)) {
      total += PERK_VALUES[perk.type][perk.rarity];
    }
  }
  return total;
}

function computeHitBreakdown(
  trueDamage: number,
  totalCritChance: number,
  totalCritDamage: number,
  effectiveHeadshotMultiplier: number | null,
  headshotRate: number,
  effectiveFireRate: number,
  effectiveMagazineSize: number | null,
  effectiveReloadTime: number | null
): HitDamageBreakdown {
  const bodyShot = trueDamage;
  const critBodyShot = trueDamage * (1 + totalCritDamage);

  let headshot: number | null = null;
  let critHeadshot: number | null = null;

  if (effectiveHeadshotMultiplier !== null) {
    const hsBonus = Math.max(0, effectiveHeadshotMultiplier - 1);
    headshot = trueDamage * (1 + hsBonus);
    // In STW, Crit Damage and Headshot Bonus are additive, not multiplicative.
    critHeadshot = trueDamage * (1 + totalCritDamage + hsBonus);
  }

  const clampedHsRate =
    effectiveHeadshotMultiplier !== null ? Math.max(0, Math.min(1, headshotRate)) : 0;

  const avgBody = bodyShot * (1 - totalCritChance) + critBodyShot * totalCritChance;
  const avgHead =
    headshot !== null && critHeadshot !== null
      ? headshot * (1 - totalCritChance) + critHeadshot * totalCritChance
      : avgBody;

  const averageHit = avgBody * (1 - clampedHsRate) + avgHead * clampedHsRate;
  const burstDps = averageHit * effectiveFireRate;

  let sustainedDps = burstDps;
  if (effectiveMagazineSize !== null && effectiveReloadTime !== null && effectiveMagazineSize > 0) {
    const timeToEmptyMag = effectiveMagazineSize / effectiveFireRate;
    const cycleTime = timeToEmptyMag + effectiveReloadTime;
    sustainedDps = cycleTime > 0 ? (effectiveMagazineSize * averageHit) / cycleTime : 0;
  }

  return {
    bodyShot,
    critBodyShot,
    headshot,
    critHeadshot,
    averageHit,
    burstDps,
    sustainedDps,
  };
}

/**
 * Calculates 6th-perk Affliction DoT (1 tick/sec for 6 seconds).
 * Does not scale with weapon level; scales with HAD, (Offense + Tech), and weapon damage perks.
 */
export function calculateAfflictionDot(
  weapon: WeaponSchematic,
  offense: number,
  tech: number,
  heroAbilityDamage: number,
  additiveWeaponPerkBonus: number,
  totalCritChance: number,
  critDamageFromPerks: number
): AfflictionBreakdown {
  const base =
    weapon.category === "melee" ? AFFLICTION_BASE_DAMAGE.melee : AFFLICTION_BASE_DAMAGE.ranged;

  const tickDamage =
    base *
    (Math.max(0, heroAbilityDamage) / 100) *
    (1 + (Math.max(0, offense) + Math.max(0, tech)) / 100) *
    (1 + additiveWeaponPerkBonus);

  // Affliction ticks can crit using weapon crit chance and crit damage perks (excluding base 50%).
  const critTickDamage = tickDamage * (1 + critDamageFromPerks);
  const averageTickDamage =
    tickDamage * (1 - totalCritChance) + critTickDamage * totalCritChance;

  return {
    active: true,
    tickDamage,
    critTickDamage,
    averageTickDamage,
    totalSixSecondDamage: averageTickDamage * AFFLICTION_BASE_DAMAGE.durationSeconds,
    dpsContribution: averageTickDamage,
  };
}

/**
 * Calculates full Fortnite: Save the World weapon damage, DPS, crit stats,
 * conditional 6th-perk combos (Hit #1 vs Hit #2+), Affliction DoT, and Elemental Matrix.
 */
export function calculateWeaponDamage(
  weapon: WeaponSchematic,
  input: CalculationInput
): CalculationResult {
  const activePerks = getActivePerks(input.perks, input.rarity);
  const isCrystal =
    input.level >= 34 && input.evolution === "crystal" && weapon.supportsCrystalEvolution;

  const useFort = input.includeFortStats !== false;
  const effectiveOffense = useFort ? Math.max(0, input.offense) : 0;
  const effectiveTech = useFort ? Math.max(0, input.tech) : 0;
  const effectiveHad = useFort ? Math.max(0, input.heroAbilityDamage) : 100;

  // 1. Base damage scaling: Rarity (exact variant or multiplier) -> Level -> Crystal Evolution -> Offense FORT stat
  const variant = weapon.rarityVariants?.[input.rarity];
  const baseForRarity = variant
    ? variant.baseDamage
    : weapon.baseStats.baseDamage * RARITY_STAT_MULTIPLIERS[input.rarity];
  const levelMod = getLevelMultiplier(input.level);
  const evolutionDmgMod = isCrystal ? CRYSTAL_EVOLUTION_MODS.damageMultiplier : 1.0;
  const offenseMod = 1 + effectiveOffense / 100;

  const scaledWeaponDamage =
    baseForRarity * levelMod * evolutionDmgMod * offenseMod;

  // 2. Fire rate / Attack speed, Magazine, Reload, Durability
  const fireRateBonus = sumPerkStat(
    activePerks,
    (t) => t === "fire_rate" || t === "attack_speed"
  );
  const evolutionFireRateMod = isCrystal ? CRYSTAL_EVOLUTION_MODS.fireRateMultiplier : 1.0;
  const effectiveFireRate = weapon.baseStats.fireRate * evolutionFireRateMod * (1 + fireRateBonus);

  const magBonus = sumPerkStat(activePerks, (t) => t === "magazine_size");
  const effectiveMagazineSize =
    weapon.baseStats.magazineSize !== null
      ? Math.round(weapon.baseStats.magazineSize * (1 + magBonus))
      : null;

  const reloadBonus = sumPerkStat(activePerks, (t) => t === "reload_speed");
  const effectiveReloadTime =
    weapon.baseStats.reloadTime !== null
      ? weapon.baseStats.reloadTime / (1 + reloadBonus)
      : null;

  const durabilityBonus = sumPerkStat(activePerks, (t) => t === "durability");
  const evolutionDurabilityMod = isCrystal ? CRYSTAL_EVOLUTION_MODS.durabilityMultiplier : 1.0;
  const effectiveDurability = Math.round(
    weapon.baseStats.baseDurability * evolutionDurabilityMod * (1 + durabilityBonus)
  );

  // 3. Crit Rating -> Crit Chance & Crit Damage
  const totalCritRating = sumPerkStat(activePerks, (t) => t === "crit_rating");
  const addedCritChance = critRatingToCritChance(totalCritRating);
  const totalCritChance = Math.min(1, weapon.baseStats.baseCritChance + addedCritChance);

  const critDamageFromPerks = sumPerkStat(activePerks, (t) => t === "crit_damage");
  const totalCritDamage = weapon.baseStats.baseCritDamage + critDamageFromPerks;

  // 4. Headshot multiplier
  const headshotPerkBonus = sumPerkStat(activePerks, (t) => t === "headshot_damage");
  const effectiveHeadshotMultiplier =
    weapon.baseStats.headshotMultiplier !== null
      ? weapon.baseStats.headshotMultiplier + headshotPerkBonus
      : null;

  // 5. Additive Damage Bonuses (Base Damage + Element Perk + Mist Monsters + Conditional)
  const genericDamageBonus = sumPerkStat(activePerks, (t) => t === "damage");
  const elementDamageBonus = sumPerkStat(activePerks, (t) => t.startsWith("element_"));
  const mistMonsterBonus = input.targetIsMistMonster
    ? sumPerkStat(activePerks, (t) => t === "conditional_mist_monsters")
    : 0;

  const baseAdditiveBonus = genericDamageBonus + elementDamageBonus + mistMonsterBonus;

  // Conditional perks activated by 6th perk on Hit #2+
  const hasSixthPerk = input.rarity === "legendary" || input.rarity === "mythic";
  const effectiveSixthPerk = hasSixthPerk ? input.sixthPerk : "none";

  let conditionalComboBonus = 0;
  if (effectiveSixthPerk === "affliction") {
    conditionalComboBonus += sumPerkStat(activePerks, (t) => t === "conditional_afflicted");
  } else if (effectiveSixthPerk === "snare") {
    conditionalComboBonus += sumPerkStat(activePerks, (t) => t === "conditional_snared");
  }

  const weaponElement = resolveWeaponElement(activePerks, weapon.lockedElement);
  const elementalMultiplier = getElementalMultiplier(weaponElement, input.targetElement);

  const firstHitTrueDamage =
    scaledWeaponDamage * (1 + baseAdditiveBonus) * elementalMultiplier;
  const subsequentHitTrueDamage =
    scaledWeaponDamage * (1 + baseAdditiveBonus + conditionalComboBonus) * elementalMultiplier;

  const firstHit = computeHitBreakdown(
    firstHitTrueDamage,
    totalCritChance,
    totalCritDamage,
    effectiveHeadshotMultiplier,
    input.headshotRate,
    effectiveFireRate,
    effectiveMagazineSize,
    effectiveReloadTime
  );

  const subsequentHits = computeHitBreakdown(
    subsequentHitTrueDamage,
    totalCritChance,
    totalCritDamage,
    effectiveHeadshotMultiplier,
    input.headshotRate,
    effectiveFireRate,
    effectiveMagazineSize,
    effectiveReloadTime
  );

  // 6. Affliction DoT
  const affliction: AfflictionBreakdown =
    effectiveSixthPerk === "affliction"
      ? calculateAfflictionDot(
          weapon,
          effectiveOffense,
          effectiveTech,
          effectiveHad,
          baseAdditiveBonus + conditionalComboBonus,
          totalCritChance,
          critDamageFromPerks
        )
      : {
          active: false,
          tickDamage: 0,
          critTickDamage: 0,
          averageTickDamage: 0,
          totalSixSecondDamage: 0,
          dpsContribution: 0,
        };

  // 6b. Damage composition breakdown (sums to subsequentHits.averageHit)
  const basePerHit = scaledWeaponDamage * elementalMultiplier;
  const perksPerHit = subsequentHitTrueDamage - basePerHit;
  const avgBodyOnly =
    subsequentHits.bodyShot * (1 - totalCritChance) +
    subsequentHits.critBodyShot * totalCritChance;
  const critPerHit = avgBodyOnly - subsequentHitTrueDamage;
  const headshotPerHit = subsequentHits.averageHit - avgBodyOnly;

  const composition = {
    basePerHit,
    perksPerHit,
    critPerHit,
    headshotPerHit,
    afflictionDps: affliction.dpsContribution,
  };

  // 7. Full Elemental Matrix across all 4 Husk elements (using subsequentHits scaling)
  const huskElements: HuskElement[] = ["physical", "fire", "water", "nature"];
  const elementalMatrix: ElementalEffectivenessRow[] = huskElements.map((targetEl) => {
    const mult = getElementalMultiplier(weaponElement, targetEl);
    const trueDmgForEl =
      scaledWeaponDamage * (1 + baseAdditiveBonus + conditionalComboBonus) * mult;
    const breakdown = computeHitBreakdown(
      trueDmgForEl,
      totalCritChance,
      totalCritDamage,
      effectiveHeadshotMultiplier,
      input.headshotRate,
      effectiveFireRate,
      effectiveMagazineSize,
      effectiveReloadTime
    );
    return {
      targetElement: targetEl,
      multiplier: mult,
      averageHit: breakdown.averageHit,
      sustainedDps: breakdown.sustainedDps,
    };
  });

  return {
    effectivePowerLevel: getEffectivePowerLevel(input.rarity, input.level),
    effectiveFireRate,
    effectiveMagazineSize,
    effectiveReloadTime,
    effectiveDurability,
    totalCritRating,
    addedCritChance,
    totalCritChance,
    totalCritDamage,
    weaponElement,
    elementalMultiplier,
    firstHit,
    subsequentHits,
    hasConditionalCombo: conditionalComboBonus > 0,
    affliction,
    composition,
    elementalMatrix,
  };
}
