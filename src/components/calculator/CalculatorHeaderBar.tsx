"use client";

import { SlidersHorizontal } from "lucide-react";
import { useId } from "react";
import { RarityBars } from "@/components/stw/RarityBars";
import { StarRating } from "@/components/stw/StarRating";
import { Badge } from "@/components/ui/Badge";
import { GameAssetImage } from "@/components/ui/GameAssetImage";
import { Input } from "@/components/ui/Input";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { RichPopoverSelect } from "@/components/ui/RichPopoverSelect";
import { Toggletip } from "@/components/ui/Toggletip";
import type { CalculationInput, Rarity, WeaponSchematic } from "@/lib/stw";

interface CalculatorHeaderBarProps {
  weapons: WeaponSchematic[];
  selectedWeapon: WeaponSchematic;
  weaponIcons: Record<string, string | null>;
  input: CalculationInput;
  powerLevel: number;
  onSelectWeapon: (slug: string) => void;
  onChangeInput: (next: CalculationInput) => void;
  onHoverRarity: (rarity: Rarity | null) => void;
}

const FORT_PRESETS = [
  { label: "Canny (1,200)", offense: 1200, tech: 1200 },
  { label: "Twine (2,200)", offense: 2200, tech: 2200 },
  { label: "PL 130 (3,200)", offense: 3200, tech: 3200 },
  { label: "Endgame (3,600)", offense: 3600, tech: 3600 },
];

export function CalculatorHeaderBar({
  weapons,
  selectedWeapon,
  weaponIcons,
  input,
  powerLevel,
  onSelectWeapon,
  onChangeInput,
  onHoverRarity,
}: CalculatorHeaderBarProps) {
  const fortPopoverId = useId();
  const fortActive = input.includeFortStats === true;

  const weaponOptions = weapons.map((w) => ({
    value: w.slug,
    label: w.name,
    sublabel: `${w.subClass.toUpperCase()} · ${w.set}`,
    media: (
      <GameAssetImage
        src={weaponIcons[w.slug]}
        alt={w.name}
        size={32}
        glowRarity={w.rarities[w.rarities.length - 1]}
      />
    ),
  }));

  return (
    <div className="p-4 border border-border bg-surface flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Left: Artwork + Rarity Bars + Rich Select */}
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <div className="w-16 shrink-0 space-y-1.5">
          <GameAssetImage
            src={weaponIcons[selectedWeapon.slug]}
            alt={`${selectedWeapon.name} schematic`}
            size={64}
            glowRarity={input.rarity}
          />
          <RarityBars
            rarities={selectedWeapon.rarities}
            value={input.rarity}
            onChange={(rarity) => onChangeInput({ ...input, rarity })}
            onHover={onHoverRarity}
          />
        </div>

        <div className="min-w-0 flex-1 max-w-sm space-y-1.5">
          <RichPopoverSelect
            ariaLabel="Select weapon schematic"
            value={selectedWeapon.slug}
            options={weaponOptions}
            searchable
            panelClassName="w-80"
            triggerClassName="px-3 py-1.5"
            onChange={onSelectWeapon}
            triggerContent={
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-foreground truncate">
                  {selectedWeapon.name}
                </div>
                <div className="text-[11px] text-muted truncate capitalize">
                  {selectedWeapon.subClass} · {selectedWeapon.set}
                </div>
              </div>
            }
          />
          <div className="flex flex-wrap items-center gap-2">
            <StarRating level={input.level} />
            <Badge tone="neutral">PL {powerLevel}</Badge>
            <Badge tone={input.rarity}>{input.rarity}</Badge>
          </div>
        </div>
      </div>

      {/* Right: Optional Advanced / F.O.R.T. HUD Trigger */}
      <div className="relative flex items-center gap-2 shrink-0">
        <button
          type="button"
          popoverTarget={fortPopoverId}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-bold border border-border bg-surface-muted hover:border-muted transition-all cursor-pointer active:scale-[0.98]"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-foreground" aria-hidden="true" />
          <span className="text-foreground">
            {fortActive
              ? `F.O.R.T. On · Off ${input.offense}`
              : "Base Stats (F.O.R.T. Off)"}
          </span>
          <span className="font-mono text-muted">
            · HS {Math.round(input.headshotRate * 100)}%
          </span>
        </button>

        <div
          id={fortPopoverId}
          popover="auto"
          className="stw-popover stw-anchored w-80 sm:w-96 p-4 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-foreground">
                Advanced Combat &amp; F.O.R.T.
              </span>
              <Toggletip
                label="About F.O.R.T. scaling"
                content="Off shows pure schematic damage (Offense 0). Turn On to simulate your actual Survivor Squad Offense, Tech (Affliction DoT), and Hero Ability Damage."
              />
            </div>
            <button
              type="button"
              onClick={() =>
                onChangeInput({ ...input, includeFortStats: !fortActive })
              }
              className={`px-2.5 py-1 text-[11px] font-bold border transition-colors cursor-pointer ${
                fortActive
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-surface-muted text-muted border-border hover:text-foreground"
              }`}
            >
              {fortActive ? "F.O.R.T. Active" : "Enable F.O.R.T."}
            </button>
          </div>

          <div className={`space-y-3 ${!fortActive ? "opacity-50" : ""}`}>
            <div className="flex flex-wrap gap-1">
              {FORT_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  disabled={!fortActive}
                  onClick={() =>
                    onChangeInput({ ...input, offense: p.offense, tech: p.tech })
                  }
                  className="px-2 py-1 text-[11px] font-bold border border-border bg-surface-muted hover:border-muted cursor-pointer disabled:cursor-not-allowed"
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Input
                id="hud-offense"
                label="Offense"
                type="number"
                min={0}
                max={10000}
                disabled={!fortActive}
                value={input.offense}
                onChange={(e) =>
                  onChangeInput({ ...input, offense: Number(e.target.value) || 0 })
                }
              />
              <Input
                id="hud-tech"
                label="Tech"
                type="number"
                min={0}
                max={10000}
                disabled={!fortActive}
                value={input.tech}
                onChange={(e) =>
                  onChangeInput({ ...input, tech: Number(e.target.value) || 0 })
                }
              />
              <Input
                id="hud-had"
                label="HAD (%)"
                type="number"
                min={10}
                max={500}
                disabled={!fortActive}
                value={input.heroAbilityDamage}
                onChange={(e) =>
                  onChangeInput({
                    ...input,
                    heroAbilityDamage: Number(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>

          <div className="pt-2 border-t border-border">
            <RangeSlider
              id="hud-hs-rate"
              label="Assumed Headshot Rate"
              value={Math.round(input.headshotRate * 100)}
              min={0}
              max={100}
              unit="%"
              disabled={selectedWeapon.baseStats.headshotMultiplier === null}
              presets={[0, 25, 50, 100]}
              onChange={(pct) =>
                onChangeInput({ ...input, headshotRate: pct / 100 })
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
