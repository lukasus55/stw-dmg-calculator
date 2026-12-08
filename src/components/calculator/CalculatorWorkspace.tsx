"use client";

import { useMemo, useState } from "react";
import { DamageResultsPanel } from "@/components/calculator/DamageResultsPanel";
import { WeaponConfigPanel } from "@/components/calculator/WeaponConfigPanel";
import {
  calculateWeaponDamage,
  type CalculationInput,
  type WeaponSchematic,
} from "@/lib/stw";

interface CalculatorWorkspaceProps {
  weapons: WeaponSchematic[];
  initialWeaponSlug?: string;
}

function buildDefaultInput(weapon: WeaponSchematic): CalculationInput {
  return {
    rarity: weapon.rarities[weapon.rarities.length - 1] ?? "legendary",
    level: 50,
    evolution: weapon.supportsCrystalEvolution ? "crystal" : "ore",
    perks: weapon.perkPools.map((pool) => ({
      type: pool[0],
      rarity: "legendary",
    })),
    sixthPerk: weapon.sixthPerks[0]?.type ?? "none",
    offense: 3000,
    tech: 3000,
    heroAbilityDamage: 100,
    targetElement: "fire",
    targetIsMistMonster: false,
    headshotRate: 0.25,
  };
}

export function CalculatorWorkspace({
  weapons,
  initialWeaponSlug,
}: CalculatorWorkspaceProps) {
  const initialWeapon =
    weapons.find((w) => w.slug === initialWeaponSlug) ?? weapons[0];

  const [selectedWeapon, setSelectedWeapon] = useState<WeaponSchematic>(initialWeapon);
  const [input, setInput] = useState<CalculationInput>(() =>
    buildDefaultInput(initialWeapon)
  );

  function handleSelectWeapon(slug: string) {
    const next = weapons.find((w) => w.slug === slug);
    if (!next) return;
    setSelectedWeapon(next);
    setInput(buildDefaultInput(next));
  }

  const result = useMemo(
    () => calculateWeaponDamage(selectedWeapon, input),
    [selectedWeapon, input]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <WeaponConfigPanel
          weapons={weapons}
          selectedWeapon={selectedWeapon}
          input={input}
          onSelectWeapon={handleSelectWeapon}
          onChangeInput={setInput}
        />
      </div>
      <div className="lg:col-span-7">
        <DamageResultsPanel result={result} />
      </div>
    </div>
  );
}
