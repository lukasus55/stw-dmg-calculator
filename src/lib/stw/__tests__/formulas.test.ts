import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calculateWeaponDamage,
  critRatingToCritChance,
  getEffectivePowerLevel,
  getElementalMultiplier,
  getLevelMultiplier,
} from "../formulas.ts";
import type { CalculationInput, WeaponSchematic } from "../types.ts";

const mockRangedWeapon: WeaponSchematic = {
  id: "test_ar",
  slug: "test-ar",
  name: "Test AR",
  category: "ranged",
  subClass: "assault",
  set: "Core",
  ammoType: "light",
  rarities: ["epic", "legendary"],
  supportsCrystalEvolution: true,
  iconPath: null,
  description: "Test assault rifle.",
  baseStats: {
    baseDamage: 40,
    baseCritChance: 0.1,
    baseCritDamage: 0.5,
    fireRate: 10.0,
    magazineSize: 30,
    reloadTime: 2.0,
    headshotMultiplier: 1.5,
    baseImpact: 40,
    baseDurability: 375,
  },
  perkPools: [
    ["crit_rating", "damage"],
    ["magazine_size", "reload_speed"],
    ["element_energy", "element_fire", "element_water", "element_nature", "element_physical"],
    ["crit_damage", "damage"],
    ["conditional_afflicted", "conditional_mist_monsters"],
  ],
  sixthPerks: [
    {
      type: "affliction",
      label: "Causes Affliction",
      description: "Causes affliction damage for 6 seconds.",
    },
  ],
  craftingCostTier5: [],
  dataStatus: "verified",
};

const baseInput: CalculationInput = {
  rarity: "legendary",
  level: 50,
  evolution: "ore",
  perks: [
    { type: "crit_rating", rarity: "legendary" },
    { type: "reload_speed", rarity: "legendary" },
    { type: "element_energy", rarity: "legendary" },
    { type: "crit_damage", rarity: "legendary" },
    { type: "conditional_afflicted", rarity: "legendary" },
  ],
  sixthPerk: "affliction",
  offense: 3000,
  tech: 3000,
  heroAbilityDamage: 100,
  targetElement: "fire",
  targetIsMistMonster: false,
  headshotRate: 0,
};

describe("STW core formulas", () => {
  it("converts Crit Rating to Crit Chance with diminishing returns", () => {
    assert.equal(critRatingToCritChance(0), 0);
    // 1x Legendary Crit Rating (30): (75 * 30) / (50 + 30) = 28.125%
    assert.ok(Math.abs(critRatingToCritChance(30) - 0.28125) < 1e-6);
    // Totally Rockin' Out (160 CR): (75 * 160) / 210 = ~57.1428%
    assert.ok(Math.abs(critRatingToCritChance(160) - 12000 / 21000) < 1e-6);
  });

  it("calculates item level scaling including Superchargers (Lvl 50 -> 60 = ~14.5%)", () => {
    assert.equal(getLevelMultiplier(1), 1.0);
    assert.ok(Math.abs(getLevelMultiplier(50) - 3.45) < 1e-6);
    assert.ok(Math.abs(getLevelMultiplier(60) - 3.95) < 1e-6);
    const superchargerGain = getLevelMultiplier(60) / getLevelMultiplier(50);
    assert.ok(Math.abs(superchargerGain - 1.1449275) < 1e-5);
  });

  it("maps schematic Power Levels accurately", () => {
    assert.equal(getEffectivePowerLevel("legendary", 50), 130);
    assert.equal(getEffectivePowerLevel("legendary", 60), 144);
    assert.equal(getEffectivePowerLevel("mythic", 60), 144);
  });

  it("applies the Elemental Effectiveness Matrix correctly", () => {
    assert.equal(getElementalMultiplier("water", "fire"), 1.0);
    assert.equal(getElementalMultiplier("fire", "water"), 0.25);
    assert.equal(getElementalMultiplier("fire", "fire"), 0.67);
    assert.equal(getElementalMultiplier("energy", "nature"), 0.75);
    assert.equal(getElementalMultiplier("physical", "fire"), 0.5);
    assert.equal(getElementalMultiplier("physical", "physical"), 1.0);
  });
});

describe("calculateWeaponDamage", () => {
  it("computes Crystal (Sunbeam) +20% damage, -10% fire rate, -20% durability vs Ore", () => {
    const oreResult = calculateWeaponDamage(mockRangedWeapon, {
      ...baseInput,
      evolution: "ore",
    });
    const crystalResult = calculateWeaponDamage(mockRangedWeapon, {
      ...baseInput,
      evolution: "crystal",
    });

    assert.ok(Math.abs(crystalResult.firstHit.bodyShot / oreResult.firstHit.bodyShot - 1.2) < 1e-6);
    assert.ok(Math.abs(crystalResult.effectiveFireRate / oreResult.effectiveFireRate - 0.9) < 1e-6);
    assert.ok(Math.abs(crystalResult.effectiveDurability / oreResult.effectiveDurability - 0.8) < 1e-6);
  });

  it("models Hit #1 vs Hit #2+ conditional perk combo (+45% vs Afflicted)", () => {
    const result = calculateWeaponDamage(mockRangedWeapon, baseInput);
    assert.equal(result.hasConditionalCombo, true);
    // Base additive = +20% (element_energy), Hit #2+ = +20% + 45% = +65%
    // Ratio = 1.65 / 1.20 = 1.375
    assert.ok(
      Math.abs(result.subsequentHits.bodyShot / result.firstHit.bodyShot - 1.65 / 1.2) < 1e-6
    );
  });

  it("calculates Affliction DoT ticks and crit-capable ticks", () => {
    const result = calculateWeaponDamage(mockRangedWeapon, baseInput);
    assert.equal(result.affliction.active, true);
    // Base=6, HAD=100 -> 1.0, Offense+Tech=6000 -> 61.0, Additive perks = +65% -> 1.65
    // Tick = 6 * 1 * 61 * 1.65 = 603.9
    assert.ok(Math.abs(result.affliction.tickDamage - 603.9) < 1e-5);
    // Crit tick excludes base 50% crit damage, uses only +135% crit_damage perk -> 603.9 * 2.35
    assert.ok(Math.abs(result.affliction.critTickDamage - 603.9 * 2.35) < 1e-4);
  });

  it("treats Crit Damage and Headshot Bonus as additive on Crit Headshots", () => {
    const result = calculateWeaponDamage(mockRangedWeapon, {
      ...baseInput,
      headshotRate: 1.0,
    });
    const body = result.firstHit.bodyShot;
    // totalCritDamage = 0.50 (base) + 1.35 (perk) = 1.85
    // hsBonus = 1.5 - 1.0 = 0.50
    // Crit Headshot = body * (1 + 1.85 + 0.50) = body * 3.35
    assert.ok(result.firstHit.critHeadshot !== null);
    assert.ok(Math.abs(result.firstHit.critHeadshot / body - 3.35) < 1e-6);
  });

  it("ignores player F.O.R.T. stats when includeFortStats is false and sums composition to averageHit", () => {
    const pureResult = calculateWeaponDamage(mockRangedWeapon, {
      ...baseInput,
      includeFortStats: false,
      headshotRate: 0.25,
    });
    const fortResult = calculateWeaponDamage(mockRangedWeapon, {
      ...baseInput,
      includeFortStats: true,
      headshotRate: 0.25,
    });

    // Offense 3000 = 31x multiplier compared to pure schematic (Offense 0)
    assert.ok(Math.abs(fortResult.firstHit.bodyShot / pureResult.firstHit.bodyShot - 31) < 1e-6);

    const compSum =
      pureResult.composition.basePerHit +
      pureResult.composition.perksPerHit +
      pureResult.composition.critPerHit +
      pureResult.composition.headshotPerHit;
    assert.ok(Math.abs(compSum - pureResult.subsequentHits.averageHit) < 1e-6);
  });
});
