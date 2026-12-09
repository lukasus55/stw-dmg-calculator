import { calculateWeaponDamage, getLevelMultiplier, resolveWeaponElement } from "./formulas.ts";
import type {
  CalculationInput,
  ElementType,
  EvolutionPath,
  PerkStatType,
  Rarity,
  SelectedPerk,
  SixthPerkType,
  WeaponSchematic,
} from "./types.ts";

export const SCORE_WEIGHTS = {
  singleTarget: 0.6,
  aoe: 0.25,
  handling: 0.15,
} as const;

export const SCORE_BENCHMARK = {
  level: 50,
  offense: 3000,
  tech: 3000,
  heroAbilityDamage: 100,
  engagementWindowSeconds: 3.0,
  rangedHeadshotRate: 0.25,
  standingStillUptime: 0.55,
  standingStillMaxBonus: 0.55,
  chainLightningTargets: 2.5,
  explosionTargets: 2.0,
  explosionDamageRatio: 0.5,
  launcherSplashTargets: 2.2,
  piercingBonusTargets: 1.5,
} as const;

export interface RawLoadoutMetrics {
  perks: SelectedPerk[];
  sixthPerk: SixthPerkType;
  effectiveDps: number;
  aoeDps: number;
  handlingRaw: number;
  combinedRawScore: number;
  benchmarkRarity: Rarity;
  benchmarkEvolution: EvolutionPath;
  benchmarkElement: ElementType;
}

export interface WeaponScoreResult {
  overallScore: number;
  singleTargetScore: number;
  aoeScore: number;
  handlingScore: number;
  effectiveDps: number;
  aoeDps: number;
  bestPerks: SelectedPerk[];
  bestSixthPerk: SixthPerkType;
  benchmarkRarity: Rarity;
  benchmarkEvolution: EvolutionPath;
  benchmarkElement: ElementType;
}

function getBenchmarkInput(
  weapon: WeaponSchematic,
  perks: SelectedPerk[],
  sixthPerk: SixthPerkType
): CalculationInput {
  const benchmarkRarity = weapon.rarities[weapon.rarities.length - 1] ?? "legendary";
  const benchmarkEvolution: EvolutionPath = weapon.supportsCrystalEvolution ? "crystal" : "ore";
  const headshotRate =
    weapon.category === "ranged" && weapon.baseStats.headshotMultiplier !== null
      ? SCORE_BENCHMARK.rangedHeadshotRate
      : 0;

  return {
    rarity: benchmarkRarity,
    level: SCORE_BENCHMARK.level,
    evolution: benchmarkEvolution,
    perks,
    sixthPerk,
    targetElement: "fire",
    targetIsMistMonster: false,
    headshotRate,
    offense: SCORE_BENCHMARK.offense,
    tech: SCORE_BENCHMARK.tech,
    heroAbilityDamage: SCORE_BENCHMARK.heroAbilityDamage,
    includeFortStats: true,
  };
}

function computeAoeDps(
  weapon: WeaponSchematic,
  sixthPerk: SixthPerkType,
  blendedSingleDps: number,
  effectiveCritChance: number,
  headshotRate: number
): number {
  let aoeMultiplier = 0;

  if (sixthPerk === "chain_lightning") {
    aoeMultiplier += SCORE_BENCHMARK.chainLightningTargets;
  } else if (sixthPerk === "headshot_explosion") {
    aoeMultiplier +=
      headshotRate * SCORE_BENCHMARK.explosionTargets * SCORE_BENCHMARK.explosionDamageRatio;
  } else if (sixthPerk === "crit_explosion") {
    aoeMultiplier +=
      effectiveCritChance * SCORE_BENCHMARK.explosionTargets * SCORE_BENCHMARK.explosionDamageRatio;
  }

  if (weapon.subClass === "launcher") {
    aoeMultiplier += SCORE_BENCHMARK.launcherSplashTargets;
  } else if (weapon.slug === "xenon-bow") {
    aoeMultiplier += SCORE_BENCHMARK.piercingBonusTargets;
  }

  return blendedSingleDps * aoeMultiplier;
}

function computeHandlingRaw(
  weapon: WeaponSchematic,
  sixthPerk: SixthPerkType,
  effectiveFireRate: number,
  effectiveMag: number | null,
  effectiveReload: number | null
): number {
  let magazineUptime = 1.0;
  if (effectiveMag !== null && effectiveReload !== null && effectiveMag > 0 && effectiveFireRate > 0) {
    const firingTime = effectiveMag / effectiveFireRate;
    magazineUptime = firingTime / (firingTime + effectiveReload);
  }

  const scaledImpact = weapon.baseStats.baseImpact * getLevelMultiplier(SCORE_BENCHMARK.level);
  const impactFactor = Math.min(1, scaledImpact / 5000);
  const snareBonus = sixthPerk === "snare" ? 0.1 : 0;
  const stationaryPenalty = sixthPerk === "standing_still_damage" ? -0.05 : 0;
  const meleeBonus = weapon.category === "melee" ? 0.05 : 0;

  return Math.max(0.1, magazineUptime * 0.75 + impactFactor * 0.25 + snareBonus + meleeBonus + stationaryPenalty);
}

/**
 * Evaluates a single perk + 6th-perk loadout under standardized benchmark conditions
 * using a 3-second engagement window to blend Hit #1 and Hit #2+ into one effective DPS.
 */
export function evaluatePerkLoadoutScore(
  weapon: WeaponSchematic,
  perks: SelectedPerk[],
  sixthPerk: SixthPerkType
): RawLoadoutMetrics {
  const input = getBenchmarkInput(weapon, perks, sixthPerk);
  const res = calculateWeaponDamage(weapon, input);

  const shotsInWindow = Math.max(1, res.effectiveFireRate * SCORE_BENCHMARK.engagementWindowSeconds);
  const hit1Weight = 1 / shotsInWindow;
  const hit2PlusWeight = 1 - hit1Weight;

  let blendedSingleDps =
    res.firstHit.sustainedDps * hit1Weight + res.subsequentHits.sustainedDps * hit2PlusWeight;

  if (sixthPerk === "standing_still_damage") {
    const uptimeBonus = SCORE_BENCHMARK.standingStillMaxBonus * SCORE_BENCHMARK.standingStillUptime;
    blendedSingleDps *= 1 + uptimeBonus;
  }

  const effectiveDps = blendedSingleDps + (res.affliction.active ? res.affliction.dpsContribution : 0);
  const aoeDps = computeAoeDps(
    weapon,
    sixthPerk,
    blendedSingleDps,
    res.totalCritChance,
    input.headshotRate
  );
  const handlingRaw = computeHandlingRaw(
    weapon,
    sixthPerk,
    res.effectiveFireRate,
    res.effectiveMagazineSize,
    res.effectiveReloadTime
  );

  // Proxy raw score used to rank perk combinations before catalog-wide normalization.
  const combinedRawScore =
    effectiveDps * SCORE_WEIGHTS.singleTarget +
    aoeDps * SCORE_WEIGHTS.aoe +
    effectiveDps * 0.15 * handlingRaw;

  return {
    perks,
    sixthPerk,
    effectiveDps,
    aoeDps,
    handlingRaw,
    combinedRawScore,
    benchmarkRarity: input.rarity,
    benchmarkEvolution: input.evolution,
    benchmarkElement: resolveWeaponElement(perks, weapon.lockedElement),
  };
}

function buildPerkCombinations(
  pools: [PerkStatType[], PerkStatType[], PerkStatType[], PerkStatType[], PerkStatType[]],
  lockedElement?: ElementType
): SelectedPerk[][] {
  const results: SelectedPerk[][] = [];

  function pickElementOrFirst(pool: PerkStatType[]): PerkStatType[] {
    if (lockedElement) return pool;
    // For benchmark consistency, evaluate Energy if available instead of duplicating across Fire/Water/Nature/Physical.
    if (pool.includes("element_energy")) return ["element_energy"];
    return pool;
  }

  const s0 = pickElementOrFirst(pools[0]);
  const s1 = pickElementOrFirst(pools[1]);
  const s2 = pickElementOrFirst(pools[2]);
  const s3 = pickElementOrFirst(pools[3]);
  const s4 = pickElementOrFirst(pools[4]);

  for (const p0 of s0) {
    for (const p1 of s1) {
      for (const p2 of s2) {
        for (const p3 of s3) {
          for (const p4 of s4) {
            results.push([
              { type: p0, rarity: "legendary" },
              { type: p1, rarity: "legendary" },
              { type: p2, rarity: "legendary" },
              { type: p3, rarity: "legendary" },
              { type: p4, rarity: "legendary" },
            ]);
          }
        }
      }
    }
  }

  return results;
}

/**
 * Enumerates all legal perk combinations for a weapon and returns the optimal God Roll.
 */
export function findOptimalWeaponLoadout(weapon: WeaponSchematic): RawLoadoutMetrics {
  const combinations = buildPerkCombinations(weapon.perkPools, weapon.lockedElement);
  const sixthOptions =
    weapon.sixthPerks.length > 0
      ? weapon.sixthPerks.map((o) => o.type)
      : (["none"] as SixthPerkType[]);

  let best: RawLoadoutMetrics | null = null;

  for (const perks of combinations) {
    for (const sixth of sixthOptions) {
      const candidate = evaluatePerkLoadoutScore(weapon, perks, sixth);
      if (!best || candidate.combinedRawScore > best.combinedRawScore) {
        best = candidate;
      }
    }
  }

  if (!best) {
    const fallbackPerks: SelectedPerk[] = weapon.perkPools.map((pool) => ({
      type: pool[0] ?? "damage",
      rarity: "legendary",
    }));
    return evaluatePerkLoadoutScore(weapon, fallbackPerks, sixthOptions[0] ?? "none");
  }

  return best;
}

/**
 * Computes normalized 0-100 Weapon Scores across a catalog of schematics.
 */
export function scoreWeaponCatalog(
  weapons: WeaponSchematic[]
): Record<string, WeaponScoreResult> {
  const rawBySlug: Record<string, RawLoadoutMetrics> = {};
  let maxSingle = 1;
  let maxAoe = 1;
  let maxHandling = 1;

  for (const weapon of weapons) {
    const best = findOptimalWeaponLoadout(weapon);
    rawBySlug[weapon.slug] = best;
    if (best.effectiveDps > maxSingle) maxSingle = best.effectiveDps;
    if (best.aoeDps > maxAoe) maxAoe = best.aoeDps;
    if (best.handlingRaw > maxHandling) maxHandling = best.handlingRaw;
  }

  const scored: Record<string, WeaponScoreResult> = {};
  for (const weapon of weapons) {
    const raw = rawBySlug[weapon.slug];
    const rawSingle = (raw.effectiveDps / maxSingle) * 100;
    const rawAoe = (raw.aoeDps / maxAoe) * 100;
    const rawHandling = (raw.handlingRaw / maxHandling) * 100;

    const singleTargetScore = Math.round(rawSingle * 100) / 100;
    const aoeScore = Math.round(rawAoe * 100) / 100;
    const handlingScore = Math.round(rawHandling * 100) / 100;

    const rawOverall =
      rawSingle * SCORE_WEIGHTS.singleTarget +
      rawAoe * SCORE_WEIGHTS.aoe +
      rawHandling * SCORE_WEIGHTS.handling;

    const overallScore = Math.max(
      0,
      Math.min(100, Math.round(rawOverall * 100) / 100)
    );

    scored[weapon.slug] = {
      overallScore,
      singleTargetScore,
      aoeScore,
      handlingScore,
      effectiveDps: raw.effectiveDps,
      aoeDps: raw.aoeDps,
      bestPerks: raw.perks,
      bestSixthPerk: raw.sixthPerk,
      benchmarkRarity: raw.benchmarkRarity,
      benchmarkEvolution: raw.benchmarkEvolution,
      benchmarkElement: raw.benchmarkElement,
    };
  }

  return scored;
}

/**
 * Convenience helper to score a single weapon against an optional reference catalog.
 */
export function calculateWeaponScore(
  weapon: WeaponSchematic,
  catalog: WeaponSchematic[] = [weapon]
): WeaponScoreResult {
  const targetCatalog = catalog.some((w) => w.slug === weapon.slug)
    ? catalog
    : [...catalog, weapon];
  return scoreWeaponCatalog(targetCatalog)[weapon.slug];
}
