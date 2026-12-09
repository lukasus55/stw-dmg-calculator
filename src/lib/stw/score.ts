import { ELEMENTAL_MATRIX } from "./constants.ts";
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
  combat: 0.85,
  handling: 0.15,
  aoeBlendSingle: 0.65,
  aoeBlendCrowd: 0.35,
} as const;

export type ElementMixMode =
  | "default_mix"
  | "physical"
  | "fire"
  | "water"
  | "nature"
  | "elemental_even";

export const SCORE_BENCHMARK = {
  level: 50,
  offense: 3000,
  tech: 3000,
  heroAbilityDamage: 100,
  engagementWindowSeconds: 3.0,
  rangedHeadshotRate: 0.25,
  defaultMistMonsterShare: 0.05,
  standingStillUptime: 0.55,
  standingStillMaxBonus: 0.55,
  chainLightningTargets: 3.5,
  explosionTargets: 2.0,
  explosionDamageRatio: 0.5,
  launcherSplashTargets: 1.5,
  piercingBonusTargets: 2.0,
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

export interface BenchmarkOptions {
  rarity?: Rarity;
  level?: number;
  evolution?: EvolutionPath;
  offense?: number;
  tech?: number;
  heroAbilityDamage?: number;
  headshotRate?: number;
  elementMix?: ElementMixMode;
  mistMonsterShare?: number;
}

export interface CatalogBenchmarks {
  maxSingle: number;
  maxAoe: number;
  maxHandling: number;
  p95Single?: number;
  p95Aoe?: number;
}

const WEAPON_MECHANIC_OVERRIDES: Record<
  string,
  { singleTargetMult?: number; aoeTargets?: number }
> = {
  "plasmatic-discharger": { singleTargetMult: 2.4, aoeTargets: 3.0 },
  "xenon-bow": { aoeTargets: 4.5 },
  "de-atomizer-9000": { singleTargetMult: 1.15, aoeTargets: 3.5 },
};

function getNatureTargetShare(mix: ElementMixMode = "default_mix"): number {
  if (mix === "nature") return 1;
  if (mix === "physical" || mix === "fire" || mix === "water") return 0;
  if (mix === "elemental_even") return 1 / 3;
  return 0.2 / 3;
}

function getPercentile(values: number[], percentile: number): number {
  const positive = values.filter((v) => v > 0).sort((a, b) => a - b);
  if (positive.length === 0) return 1;
  const idx = Math.min(positive.length - 1, Math.floor((positive.length - 1) * percentile));
  return Math.max(1, positive[idx]);
}

function normalizeSoftCapCurve(value: number, p95: number, max: number): number {
  if (value <= 0) return 0;
  const anchor = Math.max(1, Math.min(p95, max));
  if (value <= anchor) {
    return Math.pow(value / anchor, 0.42) * 92;
  }
  const headroom = Math.max(1, max - anchor);
  return 92 + 8 * Math.min(1, (value - anchor) / headroom);
}

function getWeightedElementMultiplier(
  weaponElement: ElementType,
  mix: ElementMixMode = "default_mix"
): number {
  const row = ELEMENTAL_MATRIX[weaponElement];
  if (mix === "physical") return row.physical;
  if (mix === "fire") return row.fire;
  if (mix === "water") return row.water;
  if (mix === "nature") return row.nature;
  const evenElem = (row.fire + row.water + row.nature) / 3;
  if (mix === "elemental_even") return evenElem;
  // Default Mix: 80% Physical + 20% Elemental split evenly across Fire/Water/Nature.
  return 0.8 * row.physical + 0.2 * evenElem;
}

function getBenchmarkInput(
  weapon: WeaponSchematic,
  perks: SelectedPerk[],
  sixthPerk: SixthPerkType,
  options?: BenchmarkOptions
): CalculationInput {
  const benchmarkRarity = options?.rarity ?? weapon.rarities[weapon.rarities.length - 1] ?? "legendary";
  const level = options?.level ?? SCORE_BENCHMARK.level;
  const requestedEvolution: EvolutionPath =
    options?.evolution ?? (weapon.supportsCrystalEvolution ? "crystal" : "ore");
  const benchmarkEvolution: EvolutionPath =
    level >= 34 && requestedEvolution === "crystal" && weapon.supportsCrystalEvolution
      ? "crystal"
      : "ore";
  const headshotRate =
    weapon.category === "ranged" && weapon.baseStats.headshotMultiplier !== null
      ? (options?.headshotRate ?? SCORE_BENCHMARK.rangedHeadshotRate)
      : 0;

  return {
    rarity: benchmarkRarity,
    level,
    evolution: benchmarkEvolution,
    perks,
    sixthPerk,
    // Evaluate at 1.0x (physical target) and apply weighted element mix in evaluatePerkLoadoutScore.
    targetElement: "physical",
    targetIsMistMonster: false,
    headshotRate,
    offense: options?.offense ?? SCORE_BENCHMARK.offense,
    tech: options?.tech ?? SCORE_BENCHMARK.tech,
    heroAbilityDamage: options?.heroAbilityDamage ?? SCORE_BENCHMARK.heroAbilityDamage,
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
  } else if (sixthPerk === "reload_explosion") {
    aoeMultiplier += 0.35 * SCORE_BENCHMARK.explosionTargets;
  } else if (sixthPerk === "aoe_nova") {
    aoeMultiplier += 0.45 * SCORE_BENCHMARK.explosionTargets;
  }

  if (weapon.slug in WEAPON_MECHANIC_OVERRIDES && WEAPON_MECHANIC_OVERRIDES[weapon.slug].aoeTargets) {
    aoeMultiplier += WEAPON_MECHANIC_OVERRIDES[weapon.slug].aoeTargets!;
  } else if (weapon.subClass === "launcher") {
    aoeMultiplier += SCORE_BENCHMARK.launcherSplashTargets;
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
  if (effectiveMag === 1 && effectiveReload !== null) {
    // 1-shot weapons (bows, single-shot launchers/snipers) already include reload in sustainedDps;
    // do not double-penalize them for having a 1-round magazine.
    magazineUptime = Math.min(0.95, 0.78 + 0.15 / Math.max(0.6, effectiveReload));
  } else if (effectiveMag !== null && effectiveReload !== null && effectiveMag > 0 && effectiveFireRate > 0) {
    const firingTime = effectiveMag / effectiveFireRate;
    magazineUptime = firingTime / (firingTime + effectiveReload);
  }

  const scaledImpact = weapon.baseStats.baseImpact * getLevelMultiplier(SCORE_BENCHMARK.level);
  const impactFactor = Math.min(1, scaledImpact / 4000);
  const responsiveness = weapon.category === "melee" ? 1 : Math.min(1, effectiveFireRate / 8);
  const snareBonus = sixthPerk === "snare" || sixthPerk === "freeze" || sixthPerk === "dance" ? 0.1 : 0;
  const shieldBonus = sixthPerk === "standing_still_shield" || sixthPerk === "shield_regen" ? 0.08 : 0;
  const reloadBonus = sixthPerk === "reload_damage" ? 0.06 : 0;
  const stationaryPenalty =
    sixthPerk === "standing_still_damage" || sixthPerk === "standing_still_mist" ? -0.05 : 0;

  return Math.max(
    0.1,
    magazineUptime * 0.55 +
      responsiveness * 0.25 +
      impactFactor * 0.2 +
      snareBonus +
      shieldBonus +
      reloadBonus +
      stationaryPenalty
  );
}

/**
 * Evaluates a single perk + 6th-perk loadout under standardized benchmark conditions
 * using a 3-second engagement window to blend Hit #1 and Hit #2+ into one effective DPS.
 */
export function evaluatePerkLoadoutScore(
  weapon: WeaponSchematic,
  perks: SelectedPerk[],
  sixthPerk: SixthPerkType,
  options?: BenchmarkOptions
): RawLoadoutMetrics {
  const input = getBenchmarkInput(weapon, perks, sixthPerk, options);
  const effectiveSixth: SixthPerkType =
    input.rarity === "legendary" || input.rarity === "mythic" ? sixthPerk : "none";
  const mistShare = Math.max(
    0,
    Math.min(1, options?.mistMonsterShare ?? SCORE_BENCHMARK.defaultMistMonsterShare)
  );
  const hasMistPerk = perks.some((p) => p.type === "conditional_mist_monsters");

  const resRegular = calculateWeaponDamage(weapon, {
    ...input,
    sixthPerk: effectiveSixth,
    targetIsMistMonster: false,
  });
  const resMist =
    mistShare > 0 && hasMistPerk
      ? calculateWeaponDamage(weapon, {
          ...input,
          sixthPerk: effectiveSixth,
          targetIsMistMonster: true,
        })
      : resRegular;

  const shotsInWindow = Math.max(
    1,
    resRegular.effectiveFireRate * SCORE_BENCHMARK.engagementWindowSeconds
  );
  const hit1Weight = 1 / shotsInWindow;
  const hit2PlusWeight = 1 - hit1Weight;

  const regularDps =
    resRegular.firstHit.sustainedDps * hit1Weight +
    resRegular.subsequentHits.sustainedDps * hit2PlusWeight;
  const mistDps =
    resMist.firstHit.sustainedDps * hit1Weight +
    resMist.subsequentHits.sustainedDps * hit2PlusWeight;

  const elementMult = getWeightedElementMultiplier(
    resRegular.weaponElement,
    options?.elementMix
  );
  let blendedSingleDps = (regularDps * (1 - mistShare) + mistDps * mistShare) * elementMult;

  const mechanicOverride = WEAPON_MECHANIC_OVERRIDES[weapon.slug];
  if (mechanicOverride?.singleTargetMult) {
    blendedSingleDps *= mechanicOverride.singleTargetMult;
  }

  // Slot 1-5 unique gameplay perks
  const hasSparkburstReload = perks.some((p) => p.type === "sparkburst_reload");
  if (perks.some((p) => p.type === "stormking_special")) {
    blendedSingleDps *= 1.25;
  }
  if (perks.some((p) => p.type === "hunters_mark")) {
    blendedSingleDps *= 1.15;
  }
  if (perks.some((p) => p.type === "ranged_dmg_vs_nature" || p.type === "melee_dmg_vs_nature")) {
    blendedSingleDps *= 1 + 0.44 * getNatureTargetShare(options?.elementMix);
  }

  if (effectiveSixth === "standing_still_damage") {
    const uptimeBonus = SCORE_BENCHMARK.standingStillMaxBonus * SCORE_BENCHMARK.standingStillUptime;
    blendedSingleDps *= 1 + uptimeBonus;
  } else if (effectiveSixth === "standing_still_mist") {
    blendedSingleDps *= 1 + 0.85 * SCORE_BENCHMARK.standingStillUptime * mistShare;
  } else if (effectiveSixth === "stack_damage") {
    blendedSingleDps *= 1.18;
  } else if (effectiveSixth === "stack_crit_rating") {
    blendedSingleDps *= 1.15;
  } else if (effectiveSixth === "stack_fire_rate") {
    blendedSingleDps *= 1.16;
  } else if (effectiveSixth === "missing_health_damage") {
    // Black Metal up to +80% damage based on missing health (higher uptime when paired with Reload Spark Burst).
    blendedSingleDps *= hasSparkburstReload ? 1.65 : 1.45;
  } else if (effectiveSixth === "execute") {
    blendedSingleDps *= 1.14;
  } else if (effectiveSixth === "elemental_bonus") {
    blendedSingleDps *= 1.09;
  } else if (effectiveSixth === "headshot_streak_damage") {
    blendedSingleDps *= 1 + 0.3 * Math.min(1, input.headshotRate * 2);
  } else if (effectiveSixth === "reload_damage") {
    blendedSingleDps *= 1.16;
  } else if (effectiveSixth === "reload_explosion") {
    // Paint the Field detonates marks on the primary target as well as nearby enemies.
    blendedSingleDps *= 1.4;
  } else if (effectiveSixth === "impact_break_damage") {
    blendedSingleDps *= 1.04;
  }

  let sparkburstSingleDps = 0;
  let sparkburstAoeDps = 0;
  const hasCooldownSparkburst = perks.some(
    (p) =>
      p.type === "sparkburst_kill" ||
      p.type === "sparkburst_impact" ||
      p.type === "sparkburst_headshot" ||
      p.type === "sparkburst_hitstreak"
  );
  if (hasSparkburstReload || hasCooldownSparkburst) {
    const critAvg = 1 + resRegular.totalCritChance * resRegular.totalCritDamage;
    const sparkPerTrigger =
      110 *
      (Math.max(0, input.heroAbilityDamage) / 100) *
      (1 + (Math.max(0, input.offense) + Math.max(0, input.tech)) / 100) *
      critAvg *
      12;
    if (hasSparkburstReload) {
      const cycleSeconds = Math.max(
        1.0,
        (resRegular.effectiveReloadTime ?? 1.5) + 1 / Math.max(0.5, resRegular.effectiveFireRate)
      );
      sparkburstSingleDps = sparkPerTrigger / cycleSeconds;
      sparkburstAoeDps = sparkburstSingleDps * SCORE_BENCHMARK.explosionTargets;
    } else {
      sparkburstSingleDps = sparkPerTrigger / 5.0;
      sparkburstAoeDps = sparkburstSingleDps * SCORE_BENCHMARK.explosionTargets;
    }
  }

  const effectiveDps =
    blendedSingleDps +
    sparkburstSingleDps +
    (resRegular.affliction.active ? resRegular.affliction.dpsContribution : 0);
  const aoeDps =
    computeAoeDps(
      weapon,
      effectiveSixth,
      blendedSingleDps,
      resRegular.totalCritChance,
      input.headshotRate
    ) + sparkburstAoeDps;
  const handlingRaw = computeHandlingRaw(
    weapon,
    effectiveSixth,
    resRegular.effectiveFireRate,
    resRegular.effectiveMagazineSize,
    resRegular.effectiveReloadTime
  );

  // Proxy raw score used to rank perk combinations before catalog-wide normalization.
  const combinedRawScore =
    Math.max(
      effectiveDps,
      effectiveDps * SCORE_WEIGHTS.aoeBlendSingle + aoeDps * SCORE_WEIGHTS.aoeBlendCrowd
    ) *
      SCORE_WEIGHTS.combat +
    effectiveDps * SCORE_WEIGHTS.handling * handlingRaw;

  return {
    perks,
    sixthPerk: effectiveSixth,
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
export function findOptimalWeaponLoadout(
  weapon: WeaponSchematic,
  options?: BenchmarkOptions
): RawLoadoutMetrics {
  const combinations = buildPerkCombinations(weapon.perkPools, weapon.lockedElement);
  const sixthOptions =
    weapon.sixthPerks.length > 0
      ? weapon.sixthPerks.map((o) => o.type)
      : (["none"] as SixthPerkType[]);

  let best: RawLoadoutMetrics | null = null;

  for (const perks of combinations) {
    for (const sixth of sixthOptions) {
      const candidate = evaluatePerkLoadoutScore(weapon, perks, sixth, options);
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
    return evaluatePerkLoadoutScore(weapon, fallbackPerks, sixthOptions[0] ?? "none", options);
  }

  return best;
}

/**
 * Computes the PL 130 catalog-wide normalization ceilings once.
 */
export function computeCatalogBenchmarks(
  weapons: WeaponSchematic[],
  options?: Pick<
    BenchmarkOptions,
    "offense" | "tech" | "heroAbilityDamage" | "headshotRate" | "elementMix" | "mistMonsterShare"
  >
): CatalogBenchmarks {
  let maxSingle = 1;
  let maxAoe = 1;
  let maxHandling = 1;
  const singles: number[] = [];
  const aoes: number[] = [];

  for (const weapon of weapons) {
    const best = findOptimalWeaponLoadout(weapon, options);
    singles.push(best.effectiveDps);
    aoes.push(best.aoeDps);
    if (best.effectiveDps > maxSingle) maxSingle = best.effectiveDps;
    if (best.aoeDps > maxAoe) maxAoe = best.aoeDps;
    if (best.handlingRaw > maxHandling) maxHandling = best.handlingRaw;
  }

  return {
    maxSingle,
    maxAoe,
    maxHandling,
    p95Single: getPercentile(singles, 0.95),
    p95Aoe: getPercentile(aoes, 0.95),
  };
}

/**
 * Normalizes a single raw loadout evaluation against precomputed catalog benchmarks.
 */
export function normalizeLoadoutScore(
  raw: RawLoadoutMetrics,
  benchmarks: CatalogBenchmarks
): WeaponScoreResult {
  const p95Single = benchmarks.p95Single ?? benchmarks.maxSingle;
  const p95Aoe = benchmarks.p95Aoe ?? benchmarks.maxAoe;
  const rawSingle = normalizeSoftCapCurve(raw.effectiveDps, p95Single, benchmarks.maxSingle);
  const rawAoe = raw.aoeDps > 0 ? normalizeSoftCapCurve(raw.aoeDps, p95Aoe, benchmarks.maxAoe) : 0;
  const rawHandling = (raw.handlingRaw / benchmarks.maxHandling) * 100;

  const singleTargetScore = Math.round(rawSingle * 100) / 100;
  const aoeScore = Math.round(rawAoe * 100) / 100;
  const handlingScore = Math.round(rawHandling * 100) / 100;

  const combatScore = Math.max(
    rawSingle,
    rawSingle * SCORE_WEIGHTS.aoeBlendSingle + rawAoe * SCORE_WEIGHTS.aoeBlendCrowd
  );
  const rawOverall = combatScore * SCORE_WEIGHTS.combat + rawHandling * SCORE_WEIGHTS.handling;

  const overallScore = Math.max(0, Math.min(100, Math.round(rawOverall * 100) / 100));

  return {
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

/**
 * Computes normalized 0-100 Weapon Scores across a catalog of schematics.
 */
export function scoreWeaponCatalog(
  weapons: WeaponSchematic[],
  overrideTarget?: { slug: string; options: BenchmarkOptions },
  globalOptions?: Pick<
    BenchmarkOptions,
    "offense" | "tech" | "heroAbilityDamage" | "headshotRate" | "elementMix" | "mistMonsterShare"
  >
): Record<string, WeaponScoreResult> {
  const rawBySlug: Record<string, RawLoadoutMetrics> = {};
  let maxSingle = 1;
  let maxAoe = 1;
  let maxHandling = 1;
  const singles: number[] = [];
  const aoes: number[] = [];

  for (const weapon of weapons) {
    const baseBest = findOptimalWeaponLoadout(weapon, globalOptions);
    singles.push(baseBest.effectiveDps);
    aoes.push(baseBest.aoeDps);
    if (baseBest.effectiveDps > maxSingle) maxSingle = baseBest.effectiveDps;
    if (baseBest.aoeDps > maxAoe) maxAoe = baseBest.aoeDps;
    if (baseBest.handlingRaw > maxHandling) maxHandling = baseBest.handlingRaw;

    if (overrideTarget && overrideTarget.slug === weapon.slug) {
      rawBySlug[weapon.slug] = findOptimalWeaponLoadout(weapon, {
        ...globalOptions,
        ...overrideTarget.options,
      });
    } else {
      rawBySlug[weapon.slug] = baseBest;
    }
  }

  const benchmarks: CatalogBenchmarks = {
    maxSingle,
    maxAoe,
    maxHandling,
    p95Single: getPercentile(singles, 0.95),
    p95Aoe: getPercentile(aoes, 0.95),
  };
  const scored: Record<string, WeaponScoreResult> = {};
  for (const weapon of weapons) {
    scored[weapon.slug] = normalizeLoadoutScore(rawBySlug[weapon.slug], benchmarks);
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
