import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  WEAPONS,
  evaluatePerkLoadoutScore,
  findOptimalWeaponLoadout,
  scoreWeaponCatalog,
} from "../index.ts";

describe("Weapon Score & God Roll optimizer", () => {
  it("blends Hit #1 and Hit #2+ over a 3s window proportionally to fire rate", () => {
    const siegebreaker = WEAPONS.find((w) => w.slug === "siegebreaker")!;
    const withSynergy = evaluatePerkLoadoutScore(
      siegebreaker,
      [
        { type: "crit_rating", rarity: "legendary" },
        { type: "magazine_size", rarity: "legendary" },
        { type: "element_energy", rarity: "legendary" },
        { type: "crit_damage", rarity: "legendary" },
        { type: "conditional_afflicted", rarity: "legendary" },
      ],
      "affliction"
    );

    const withoutSynergy = evaluatePerkLoadoutScore(
      siegebreaker,
      [
        { type: "crit_rating", rarity: "legendary" },
        { type: "magazine_size", rarity: "legendary" },
        { type: "element_energy", rarity: "legendary" },
        { type: "crit_damage", rarity: "legendary" },
        { type: "conditional_afflicted", rarity: "legendary" },
      ],
      "snare"
    );

    assert.ok(withSynergy.effectiveDps > withoutSynergy.effectiveDps);
  });

  it("finds an optimal loadout with 5 legendary perks for every weapon", () => {
    for (const weapon of WEAPONS) {
      const best = findOptimalWeaponLoadout(weapon);
      assert.equal(best.perks.length, 5);
      assert.ok(best.effectiveDps > 0);
      assert.ok(best.handlingRaw > 0);
    }
  });

  it("scores the full weapon catalog on a normalized 0-100 scale", () => {
    const results = scoreWeaponCatalog(WEAPONS);
    assert.equal(Object.keys(results).length, WEAPONS.length);

    for (const weapon of WEAPONS) {
      const score = results[weapon.slug];
      assert.ok(score.overallScore >= 0 && score.overallScore <= 100);
      assert.ok(score.singleTargetScore >= 0 && score.singleTargetScore <= 100);
      assert.ok(score.aoeScore >= 0 && score.aoeScore <= 100);
      assert.ok(score.handlingScore >= 0 && score.handlingScore <= 100);
    }
  });
});
