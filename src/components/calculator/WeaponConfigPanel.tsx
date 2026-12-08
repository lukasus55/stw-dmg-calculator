"use client";

import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ToggleGroup } from "@/components/ui/ToggleGroup";
import {
  PERK_LABELS,
  UNLOCKED_PERK_SLOTS_BY_RARITY,
  type CalculationInput,
  type EvolutionPath,
  type HuskElement,
  type PerkRarity,
  type PerkStatType,
  type Rarity,
  type SixthPerkType,
  type WeaponSchematic,
} from "@/lib/stw";

interface WeaponConfigPanelProps {
  weapons: WeaponSchematic[];
  selectedWeapon: WeaponSchematic;
  input: CalculationInput;
  onSelectWeapon: (slug: string) => void;
  onChangeInput: (next: CalculationInput) => void;
}

const PERK_RARITIES: PerkRarity[] = ["common", "uncommon", "rare", "epic", "legendary"];

export function WeaponConfigPanel({
  weapons,
  selectedWeapon,
  input,
  onSelectWeapon,
  onChangeInput,
}: WeaponConfigPanelProps) {
  const unlockedSlots = UNLOCKED_PERK_SLOTS_BY_RARITY[input.rarity];
  const hasSixthPerk = input.rarity === "legendary" || input.rarity === "mythic";

  function updatePerk(index: number, type: PerkStatType, rarity: PerkRarity) {
    const nextPerks = input.perks.map((p, i) => (i === index ? { type, rarity } : p));
    onChangeInput({ ...input, perks: nextPerks });
  }

  return (
    <div className="space-y-6">
      {/* Weapon & Evolution */}
      <section className="p-4 border border-border rounded-sm bg-surface space-y-4">
        <h2 className="font-header font-bold text-base text-foreground border-b border-border pb-2">
          1. Schematic &amp; Evolution
        </h2>

        <Select
          id="calc-weapon"
          label="Weapon Schematic"
          value={selectedWeapon.slug}
          onChange={(e) => onSelectWeapon(e.target.value)}
        >
          {weapons.map((w) => (
            <option key={w.id} value={w.slug}>
              {w.name} ({w.subClass})
            </option>
          ))}
        </Select>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            id="calc-rarity"
            label="Rarity"
            value={input.rarity}
            onChange={(e) =>
              onChangeInput({ ...input, rarity: e.target.value as Rarity })
            }
          >
            {selectedWeapon.rarities.map((r) => (
              <option key={r} value={r}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </option>
            ))}
          </Select>

          <Select
            id="calc-level"
            label="Level (Superchargers)"
            value={String(input.level)}
            onChange={(e) =>
              onChangeInput({ ...input, level: Number(e.target.value) })
            }
          >
            <option value="20">Lvl 20 (2-Star)</option>
            <option value="30">Lvl 30 (3-Star)</option>
            <option value="40">Lvl 40 (4-Star)</option>
            <option value="50">Lvl 50 (5-Star / PL 130)</option>
            <option value="52">Lvl 52 (1x Supercharger / PL 133)</option>
            <option value="54">Lvl 54 (2x Supercharger / PL 136)</option>
            <option value="56">Lvl 56 (3x Supercharger / PL 139)</option>
            <option value="58">Lvl 58 (4x Supercharger / PL 142)</option>
            <option value="60">Lvl 60 (5x Supercharger / PL 144)</option>
          </Select>
        </div>

        <ToggleGroup<EvolutionPath>
          label="Tier 4/5 Evolution Path"
          value={input.evolution}
          onChange={(evolution) => onChangeInput({ ...input, evolution })}
          options={[
            { value: "ore", label: "Ore (Obsidian / Brightcore)" },
            {
              value: "crystal",
              label: "Crystal (Shadowshard / Sunbeam)",
              disabled: !selectedWeapon.supportsCrystalEvolution || input.level < 34,
            },
          ]}
        />
      </section>

      {/* Perks 1-6 */}
      <section className="p-4 border border-border rounded-sm bg-surface space-y-3">
        <h2 className="font-header font-bold text-base text-foreground border-b border-border pb-2">
          2. Perks (Slots 1–6)
        </h2>

        {selectedWeapon.perkPools.map((pool, idx) => {
          const locked = idx >= unlockedSlots;
          const current = input.perks[idx] ?? { type: pool[0], rarity: "legendary" };
          return (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
              <div className="sm:col-span-2">
                <Select
                  id={`perk-slot-${idx}`}
                  label={`Slot ${idx + 1}${locked ? " (Locked)" : ""}`}
                  disabled={locked}
                  value={current.type}
                  onChange={(e) =>
                    updatePerk(idx, e.target.value as PerkStatType, current.rarity)
                  }
                >
                  {pool.map((perkType) => (
                    <option key={perkType} value={perkType}>
                      {PERK_LABELS[perkType]}
                    </option>
                  ))}
                </Select>
              </div>
              <Select
                id={`perk-rarity-${idx}`}
                label="Tier"
                disabled={locked}
                value={current.rarity}
                onChange={(e) =>
                  updatePerk(idx, current.type, e.target.value as PerkRarity)
                }
              >
                {PERK_RARITIES.map((pr) => (
                  <option key={pr} value={pr}>
                    {pr.charAt(0).toUpperCase() + pr.slice(1)}
                  </option>
                ))}
              </Select>
            </div>
          );
        })}

        <Select
          id="perk-slot-6"
          label={hasSixthPerk ? "6th Perk (Core)" : "6th Perk (Requires Legendary+)"}
          disabled={!hasSixthPerk}
          value={input.sixthPerk}
          onChange={(e) =>
            onChangeInput({ ...input, sixthPerk: e.target.value as SixthPerkType })
          }
        >
          {selectedWeapon.sixthPerks.map((sp) => (
            <option key={sp.type} value={sp.type}>
              {sp.label}
            </option>
          ))}
          <option value="none">None / Inactive</option>
        </Select>
      </section>

      {/* Player F.O.R.T. & Target */}
      <section className="p-4 border border-border rounded-sm bg-surface space-y-4">
        <h2 className="font-header font-bold text-base text-foreground border-b border-border pb-2">
          3. Player F.O.R.T. &amp; Target
        </h2>

        <div className="grid grid-cols-3 gap-3">
          <Input
            id="stat-offense"
            label="Offense"
            type="number"
            min={0}
            max={10000}
            value={input.offense}
            onChange={(e) =>
              onChangeInput({ ...input, offense: Number(e.target.value) || 0 })
            }
          />
          <Input
            id="stat-tech"
            label="Tech (DoT)"
            type="number"
            min={0}
            max={10000}
            value={input.tech}
            onChange={(e) =>
              onChangeInput({ ...input, tech: Number(e.target.value) || 0 })
            }
          />
          <Input
            id="stat-had"
            label="HAD (%)"
            type="number"
            min={10}
            max={500}
            value={input.heroAbilityDamage}
            onChange={(e) =>
              onChangeInput({
                ...input,
                heroAbilityDamage: Number(e.target.value) || 0,
              })
            }
          />
        </div>

        <ToggleGroup<HuskElement>
          label="Target Husk Element"
          value={input.targetElement}
          onChange={(targetElement) => onChangeInput({ ...input, targetElement })}
          options={[
            { value: "physical", label: "Physical" },
            { value: "fire", label: "Fire" },
            { value: "water", label: "Water" },
            { value: "nature", label: "Nature" },
          ]}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
          <Input
            id="stat-hs-rate"
            label="Headshot Rate (%)"
            type="number"
            min={0}
            max={100}
            disabled={selectedWeapon.baseStats.headshotMultiplier === null}
            value={Math.round(input.headshotRate * 100)}
            onChange={(e) =>
              onChangeInput({
                ...input,
                headshotRate: Math.max(0, Math.min(100, Number(e.target.value) || 0)) / 100,
              })
            }
          />
          <ToggleGroup<"no" | "yes">
            label="Mist Monster / Boss"
            value={input.targetIsMistMonster ? "yes" : "no"}
            onChange={(v) =>
              onChangeInput({ ...input, targetIsMistMonster: v === "yes" })
            }
            options={[
              { value: "no", label: "Regular Husk" },
              { value: "yes", label: "Mist Monster" },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
