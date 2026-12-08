"use client";

import { EvolutionCards } from "@/components/stw/EvolutionCards";
import { LevelSuperchargerControl } from "@/components/stw/LevelSuperchargerControl";
import { PerkWorkbenchRow } from "@/components/stw/PerkWorkbenchRow";
import { SixthPerkSelector } from "@/components/stw/SixthPerkSelector";
import { UNLOCKED_PERK_SLOTS_BY_RARITY, type CalculationInput, type WeaponSchematic } from "@/lib/stw";

interface WeaponConfigPanelProps {
  selectedWeapon: WeaponSchematic;
  materialIcons: Record<string, string | null>;
  input: CalculationInput;
  onChangeInput: (next: CalculationInput) => void;
  onPreviewInput: (preview: CalculationInput | null) => void;
}

export function WeaponConfigPanel({
  selectedWeapon,
  materialIcons,
  input,
  onChangeInput,
  onPreviewInput,
}: WeaponConfigPanelProps) {
  const unlockedSlots = UNLOCKED_PERK_SLOTS_BY_RARITY[input.rarity];
  const hasSixthPerk = input.rarity === "legendary" || input.rarity === "mythic";
  const isTier5 = input.level >= 41;

  function maxAllPerks() {
    onChangeInput({
      ...input,
      perks: input.perks.map((p) => ({ ...p, rarity: "legendary" })),
    });
  }

  return (
    <div className="space-y-4">
      <section className="p-4 border border-border rounded-sm bg-surface space-y-4">
        <LevelSuperchargerControl
          level={input.level}
          superchargerIconSrc={materialIcons["weapon-supercharger"] ?? null}
          onChange={(level) => onChangeInput({ ...input, level })}
          onHover={(lvl) =>
            onPreviewInput(lvl !== null ? { ...input, level: lvl } : null)
          }
        />

        <EvolutionCards
          level={input.level}
          supportsCrystal={selectedWeapon.supportsCrystalEvolution}
          value={input.evolution}
          oreIconSrc={
            materialIcons[isTier5 ? "brightcore-ore" : "obsidian-ore"] ?? null
          }
          crystalIconSrc={
            materialIcons[isTier5 ? "sunbeam-crystal" : "shadowshard-crystal"] ?? null
          }
          onChange={(evolution) => onChangeInput({ ...input, evolution })}
          onHover={(evo) =>
            onPreviewInput(evo !== null ? { ...input, evolution: evo } : null)
          }
        />
      </section>

      <section className="p-4 border border-border rounded-sm bg-surface space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
          <h2 className="font-header font-bold text-sm text-foreground">
            Perks (Slots 1–6)
          </h2>
          <button
            type="button"
            onClick={maxAllPerks}
            className="text-[11px] font-bold text-muted hover:text-foreground underline cursor-pointer"
          >
            Max All (Legendary)
          </button>
        </div>

        <div className="space-y-2">
          {selectedWeapon.perkPools.map((pool, idx) => {
            const locked = idx >= unlockedSlots;
            const current = input.perks[idx] ?? {
              type: pool[0],
              rarity: "legendary",
            };
            return (
              <PerkWorkbenchRow
                key={idx}
                slotIndex={idx}
                pool={pool}
                perk={current}
                locked={locked}
                onChange={(nextPerk) =>
                  onChangeInput({
                    ...input,
                    perks: input.perks.map((p, i) => (i === idx ? nextPerk : p)),
                  })
                }
                onHover={(hoveredPerk) =>
                  onPreviewInput(
                    hoveredPerk
                      ? {
                          ...input,
                          perks: input.perks.map((p, i) =>
                            i === idx ? hoveredPerk : p
                          ),
                        }
                      : null
                  )
                }
              />
            );
          })}
        </div>

        <SixthPerkSelector
          options={selectedWeapon.sixthPerks}
          value={input.sixthPerk}
          slot5Perk={input.perks[4]}
          locked={!hasSixthPerk}
          onChange={(sixthPerk) => onChangeInput({ ...input, sixthPerk })}
          onHover={(sp) =>
            onPreviewInput(sp !== null ? { ...input, sixthPerk: sp } : null)
          }
        />
      </section>
    </div>
  );
}
