"use client";

import { useMemo, useState } from "react";
import { CalculatorHeaderBar } from "@/components/calculator/CalculatorHeaderBar";
import { DamageResultsPanel } from "@/components/calculator/DamageResultsPanel";
import { WeaponConfigPanel } from "@/components/calculator/WeaponConfigPanel";
import {
  calculateWeaponDamage,
  type CalculationInput,
  type WeaponSchematic,
} from "@/lib/stw";

interface CalculatorWorkspaceProps {
  weapons: WeaponSchematic[];
  weaponIcons: Record<string, string | null>;
  materialIcons: Record<string, string | null>;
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
    includeFortStats: false,
    offense: 3200,
    tech: 3200,
    heroAbilityDamage: 100,
    targetElement: "fire",
    targetIsMistMonster: false,
    headshotRate: 0,
  };
}

export function CalculatorWorkspace({
  weapons,
  weaponIcons,
  materialIcons,
  initialWeaponSlug,
}: CalculatorWorkspaceProps) {
  const initialWeapon =
    weapons.find((w) => w.slug === initialWeaponSlug) ?? weapons[0];

  const [selectedWeapon, setSelectedWeapon] = useState<WeaponSchematic>(initialWeapon);
  const [input, setInput] = useState<CalculationInput>(() =>
    buildDefaultInput(initialWeapon)
  );
  const [previewInput, setPreviewInput] = useState<CalculationInput | null>(null);

  function handleSelectWeapon(slug: string) {
    const next = weapons.find((w) => w.slug === slug);
    if (!next) return;
    setSelectedWeapon(next);
    setInput((prev) => ({
      ...buildDefaultInput(next),
      includeFortStats: prev.includeFortStats,
      offense: prev.offense,
      tech: prev.tech,
      heroAbilityDamage: prev.heroAbilityDamage,
      headshotRate: next.baseStats.headshotMultiplier !== null ? prev.headshotRate : 0,
    }));
    setPreviewInput(null);
  }

  const result = useMemo(
    () => calculateWeaponDamage(selectedWeapon, input),
    [selectedWeapon, input]
  );

  const previewResult = useMemo(
    () => (previewInput ? calculateWeaponDamage(selectedWeapon, previewInput) : null),
    [selectedWeapon, previewInput]
  );

  return (
    <div className="space-y-5">
      <CalculatorHeaderBar
        weapons={weapons}
        selectedWeapon={selectedWeapon}
        weaponIcons={weaponIcons}
        input={input}
        powerLevel={result.effectivePowerLevel}
        onSelectWeapon={handleSelectWeapon}
        onChangeInput={setInput}
        onHoverRarity={(rarity) =>
          setPreviewInput(rarity ? { ...input, rarity } : null)
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5">
          <WeaponConfigPanel
            selectedWeapon={selectedWeapon}
            materialIcons={materialIcons}
            input={input}
            onChangeInput={setInput}
            onPreviewInput={setPreviewInput}
          />
        </div>

        <div className="lg:col-span-7">
          <DamageResultsPanel
            weapon={selectedWeapon}
            input={input}
            result={result}
            previewResult={previewResult}
            onChangeTargetElement={(targetElement) =>
              setInput({ ...input, targetElement })
            }
            onChangeMistMonster={(targetIsMistMonster) =>
              setInput({ ...input, targetIsMistMonster })
            }
            onHoverTargetElement={(targetElement) =>
              setPreviewInput(
                targetElement ? { ...input, targetElement } : null
              )
            }
          />
        </div>
      </div>
    </div>
  );
}
