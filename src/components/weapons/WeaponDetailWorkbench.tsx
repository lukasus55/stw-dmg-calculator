"use client";

import { ArrowUpRight, Star } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { ElementIcon } from "@/components/stw/ElementIcon";
import { Button } from "@/components/ui/Button";
import { GameAssetImage } from "@/components/ui/GameAssetImage";
import { ToggleGroup } from "@/components/ui/ToggleGroup";
import { PerkPoolItem, SixthPerkPoolItem } from "@/components/weapons/PerkPoolItem";
import { TermTooltip } from "@/components/weapons/TermTooltip";
import {
  CRYSTAL_EVOLUTION_MODS,
  getEffectivePowerLevel,
  getLevelMultiplier,
  RARITY_STAT_MULTIPLIERS,
  SCORE_BENCHMARK,
  UNLOCKED_PERK_SLOTS_BY_RARITY,
  type EvolutionPath,
  type Rarity,
  type WeaponSchematic,
  type WeaponScoreResult,
} from "@/lib/stw";

export type TierNumber = "1" | "2" | "3" | "4" | "5";

const TIER_LEVEL: Record<TierNumber, number> = {
  "1": 10,
  "2": 20,
  "3": 30,
  "4": 40,
  "5": 50,
};

const SLOT_UNLOCK_LEVELS = [5, 10, 15, 15, 20] as const;
const SIXTH_UNLOCK_LEVEL = 25;

const RARITY_TEXT_CLASS: Record<Rarity, string> = {
  common: "text-rarity-common",
  uncommon: "text-rarity-uncommon",
  rare: "text-rarity-rare",
  epic: "text-rarity-epic",
  legendary: "text-rarity-legendary",
  mythic: "text-rarity-mythic",
};

const RARITY_LABELS: Record<Rarity, string> = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
  mythic: "Mythic",
};

interface CraftingMaterialView {
  name: string;
  amount: number;
  iconSrc: string | null;
}

interface WeaponDetailWorkbenchProps {
  weapon: WeaponSchematic;
  weaponIconSrc: string | null;
  categoryIconSrc: string;
  ammoIconSrc: string | null;
  craftingMaterials: CraftingMaterialView[];
  variantScores: Record<string, WeaponScoreResult>;
  defaultVariantKey: string;
}

export function WeaponDetailWorkbench({
  weapon,
  weaponIconSrc,
  categoryIconSrc,
  ammoIconSrc,
  craftingMaterials,
  variantScores,
  defaultVariantKey,
}: WeaponDetailWorkbenchProps) {
  const [defaultRarity, defaultTier, defaultEvo] = defaultVariantKey.split("-") as [
    Rarity,
    TierNumber,
    EvolutionPath,
  ];
  const [rarity, setRarity] = useState<Rarity>(defaultRarity);
  const [tier, setTier] = useState<TierNumber>(defaultTier);
  const [evolution, setEvolution] = useState<EvolutionPath>(defaultEvo);

  const canChooseCrystal =
    weapon.supportsCrystalEvolution && (tier === "4" || tier === "5");
  const effectiveEvolution: EvolutionPath = canChooseCrystal ? evolution : "ore";
  const activeKey = `${rarity}-${tier}-${effectiveEvolution}`;
  const score = variantScores[activeKey] ?? variantScores[defaultVariantKey];

  const variant = weapon.rarityVariants?.[rarity];
  const displayName = variant?.name ?? weapon.name;
  const displayIconSrc = variant?.iconPath ?? weaponIconSrc;

  const level = TIER_LEVEL[tier];
  const powerLevel = getEffectivePowerLevel(rarity, level);
  const levelMult = getLevelMultiplier(level);
  const isCrystal = effectiveEvolution === "crystal";
  const unlockedSlotsByRarity = UNLOCKED_PERK_SLOTS_BY_RARITY[rarity];

  const scaledStats = useMemo(() => {
    const baseDmg =
      variant?.baseDamage ?? weapon.baseStats.baseDamage * RARITY_STAT_MULTIPLIERS[rarity];
    const baseImp =
      variant?.baseImpact ?? weapon.baseStats.baseImpact * RARITY_STAT_MULTIPLIERS[rarity];

    const offenseMult = 1 + SCORE_BENCHMARK.offense / 100;
    const dmgMult = levelMult * (isCrystal ? CRYSTAL_EVOLUTION_MODS.damageMultiplier : 1) * offenseMult;
    const frMult = isCrystal ? CRYSTAL_EVOLUTION_MODS.fireRateMultiplier : 1;
    const durMult = isCrystal ? CRYSTAL_EVOLUTION_MODS.durabilityMultiplier : 1;

    const damage = Math.round(baseDmg * dmgMult);
    const fireRate = weapon.baseStats.fireRate * frMult;
    const durability = Math.round(weapon.baseStats.baseDurability * durMult);
    const impact = Math.round(baseImp * levelMult);
    const shotsBeforeBreak = weapon.baseStats.durabilityPerUse
      ? Math.round(durability / weapon.baseStats.durabilityPerUse)
      : null;

    return [
      { label: "Damage", value: damage.toLocaleString("en-US") },
      {
        label: "Crit Chance / Damage",
        value: `${Math.round(weapon.baseStats.baseCritChance * 100)}% / +${Math.round(weapon.baseStats.baseCritDamage * 100)}%`,
      },
      { label: "Fire / Attack Rate", value: `${fireRate.toFixed(2)}/s` },
      {
        label: "Headshot Multiplier",
        value: weapon.baseStats.headshotMultiplier
          ? `${weapon.baseStats.headshotMultiplier}x`
          : "N/A",
      },
      {
        label: "Magazine Size",
        value: weapon.baseStats.magazineSize !== null ? `${weapon.baseStats.magazineSize}` : "N/A",
      },
      {
        label: "Reload Time",
        value: weapon.baseStats.reloadTime !== null ? `${weapon.baseStats.reloadTime}s` : "N/A",
      },
      { label: "Impact", value: impact.toLocaleString("en-US") },
      { label: "Durability", value: durability.toString() },
      ...(shotsBeforeBreak !== null
        ? [{ label: "Shots Before Breakage", value: shotsBeforeBreak.toLocaleString("en-US") }]
        : []),
    ];
  }, [weapon, variant, rarity, levelMult, isCrystal]);

  const oreLabel = tier === "5" ? "Brightcore" : "Obsidian";
  const crystalLabel = tier === "5" ? "Sunbeam" : "Shadowshard";
  const oreIconSrc =
    tier === "5" ? "/images/materials/brightcore-ore.png" : "/images/materials/obsidian-ore.png";
  const crystalIconSrc =
    tier === "5"
      ? "/images/materials/sunbeam-crystal.png"
      : "/images/materials/shadowshard-crystal.png";

  const tierOptions = (["1", "2", "3", "4", "5"] as TierNumber[]).map((t) => ({
    value: t,
    label: `${t} (Lvl ${TIER_LEVEL[t]})`,
    icon: <Star className="w-3 h-3 text-muted" aria-hidden="true" />,
  }));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-5">
      {/* Hero Header */}
      <header className="pb-5 border-b border-border space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start gap-5">
            {displayIconSrc ? (
              <GameAssetImage
                src={displayIconSrc}
                alt={`${displayName} schematic`}
                size={96}
                glowRarity={rarity}
              />
            ) : null}

            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline gap-3">
                <h1 className="font-header font-bold text-2xl sm:text-3xl text-foreground">
                  {displayName}
                </h1>
                <span className={`text-xs font-medium capitalize ${RARITY_TEXT_CLASS[rarity]}`}>
                  {rarity}
                </span>
                {weapon.lockedElement ? (
                  <span className="inline-flex items-center gap-1.5 text-xs capitalize text-muted">
                    <ElementIcon element={weapon.lockedElement} className="w-3.5 h-3.5" />
                    <span>{weapon.lockedElement}</span>
                  </span>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5 capitalize">
                  <Image
                    src={categoryIconSrc}
                    alt=""
                    width={16}
                    height={16}
                    aria-hidden="true"
                    className="object-contain"
                  />
                  <span>
                    {weapon.subClass} · {weapon.set}
                  </span>
                </span>
                {ammoIconSrc && weapon.ammoType !== "none" ? (
                  <span className="inline-flex items-center gap-1.5 capitalize">
                    <Image
                      src={ammoIconSrc}
                      alt=""
                      width={16}
                      height={16}
                      aria-hidden="true"
                      className="object-contain"
                    />
                    <span>{weapon.ammoType} ammo</span>
                  </span>
                ) : null}
              </div>

              <p className="text-sm text-muted max-w-2xl leading-relaxed">
                {weapon.description}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-3 shrink-0">
            <Button
              href={`/calculator?weapon=${weapon.slug}`}
              variant="primary"
              size="md"
              icon={<ArrowUpRight className="w-4 h-4" aria-hidden="true" />}
              iconSide="right"
            >
              Open in Calculator
            </Button>

            <div className="md:text-right">
              <div className="text-xs text-muted">
                <TermTooltip term="weapon_score" label="Weapon Score" />
              </div>
              <div className="tabular-nums font-bold text-2xl text-foreground">
                {score.overallScore.toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        {/* Rarity, Tier & Evolution Selectors */}
        <div className="flex flex-wrap items-end gap-4 pt-2">
          {weapon.rarities.length > 1 ? (
            <ToggleGroup<Rarity>
              label="Rarity"
              value={rarity}
              onChange={setRarity}
              options={weapon.rarities.map((r) => ({
                value: r,
                label: RARITY_LABELS[r],
              }))}
            />
          ) : null}

          <ToggleGroup<TierNumber>
            label="Schematic Tier"
            value={tier}
            onChange={setTier}
            options={tierOptions}
          />

          {canChooseCrystal ? (
            <ToggleGroup<EvolutionPath>
              label="Evolution Material"
              value={effectiveEvolution}
              onChange={setEvolution}
              options={[
                {
                  value: "ore",
                  label: oreLabel,
                  icon: (
                    <Image
                      src={oreIconSrc}
                      alt=""
                      width={16}
                      height={16}
                      aria-hidden="true"
                      className="object-contain"
                    />
                  ),
                },
                {
                  value: "crystal",
                  label: crystalLabel,
                  icon: (
                    <Image
                      src={crystalIconSrc}
                      alt=""
                      width={16}
                      height={16}
                      aria-hidden="true"
                      className="object-contain"
                    />
                  ),
                },
              ]}
            />
          ) : null}
        </div>
      </header>

      {/* Row 1: Statistics (Left) + Crafting Cost & Score Breakdown (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        <section className="border border-border bg-surface p-4 space-y-2.5">
          <h2 className="font-header font-bold text-sm text-foreground">
            Statistics (Tier {tier} · PL {powerLevel} · Offense {SCORE_BENCHMARK.offense.toLocaleString("en-US")})
          </h2>
          <div className="divide-y divide-border">
            {scaledStats.map((row) => (
              <div
                key={row.label}
                className="py-1.5 flex items-center justify-between text-sm first:pt-1 last:pb-0"
              >
                <span className="text-muted">{row.label}</span>
                <span className="tabular-nums font-medium text-foreground">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-5">
          <section className="border border-border bg-surface p-4 space-y-2.5">
            <h2 className="font-header font-bold text-sm text-foreground">
              Tier 5 Crafting Cost
            </h2>
            <div className="divide-y divide-border">
              {craftingMaterials.map((mat) => (
                <div
                  key={mat.name}
                  className="py-1.5 flex items-center justify-between text-sm first:pt-1 last:pb-0"
                >
                  <span className="inline-flex items-center gap-2.5 text-muted">
                    {mat.iconSrc ? (
                      <Image
                        src={mat.iconSrc}
                        alt={`${mat.name} icon`}
                        width={20}
                        height={20}
                        className="object-contain shrink-0"
                      />
                    ) : null}
                    <span>{mat.name}</span>
                  </span>
                  <span className="tabular-nums font-medium text-foreground">
                    ×{mat.amount}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="border border-border bg-surface p-4 space-y-3">
            <h2 className="font-header font-bold text-sm text-foreground">
              Score Breakdown (PL {powerLevel})
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <div className="text-xs text-muted">
                  <TermTooltip term="single_target" label="Single Target" />
                </div>
                <div className="tabular-nums font-medium text-foreground">
                  {score.singleTargetScore.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted">
                  <TermTooltip term="aoe_crowd" label="AoE / Crowd" />
                </div>
                <div className="tabular-nums font-medium text-foreground">
                  {score.aoeScore.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted">
                  <TermTooltip term="handling" label="Handling" />
                </div>
                <div className="tabular-nums font-medium text-foreground">
                  {score.handlingScore.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted">
                  <TermTooltip term="effective_3s_dps" label="Effective 3s DPS" />
                </div>
                <div className="tabular-nums font-medium text-foreground">
                  {Math.round(score.effectiveDps).toLocaleString("en-US")}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Row 2: Valid Perk Pools with Rarity & Tier Unlock State */}
      <section className="border border-border bg-surface p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-header font-bold text-sm text-foreground">
            Valid Perk Pools (Slots 1–5 &amp; 6th Perk)
          </h2>
          <span className="text-xs text-foreground">
            Optimal God Roll highlighted
          </span>
        </div>

        <div className="divide-y divide-border">
          {weapon.perkPools.map((pool, idx) => {
            const unlockLvl = SLOT_UNLOCK_LEVELS[idx];
            const lockedByRarity = idx >= unlockedSlotsByRarity;
            const lockedByLevel = level < unlockLvl;
            const isLocked = lockedByRarity || lockedByLevel;
            const optimalPerk = score.bestPerks[idx]?.type;

            return (
              <div
                key={idx}
                className={`py-2 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 first:pt-1 ${
                  isLocked ? "opacity-45" : ""
                }`}
              >
                <div className="w-28 text-xs text-muted shrink-0">
                  Slot {idx + 1}
                  {lockedByRarity
                    ? " (Higher Rarity)"
                    : lockedByLevel
                    ? ` (Lvl ${unlockLvl})`
                    : ""}
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                  {pool.map((perk) => (
                    <PerkPoolItem
                      key={perk}
                      type={perk}
                      isOptimal={!isLocked && perk === optimalPerk}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {(() => {
            const lockedByRarity = rarity !== "legendary" && rarity !== "mythic";
            const lockedByLevel = level < SIXTH_UNLOCK_LEVEL;
            const isLocked = lockedByRarity || lockedByLevel;

            return (
              <div
                className={`py-2 pb-0 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 ${
                  isLocked ? "opacity-45" : ""
                }`}
              >
                <div className="w-28 text-xs text-muted shrink-0">
                  6th Perk
                  {lockedByRarity
                    ? " (Legendary+)"
                    : lockedByLevel
                    ? ` (Lvl ${SIXTH_UNLOCK_LEVEL})`
                    : ""}
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                  {weapon.sixthPerks.map((sp) => (
                    <SixthPerkPoolItem
                      key={sp.type}
                      label={sp.label}
                      description={sp.description}
                      isOptimal={!isLocked && sp.type === score.bestSixthPerk}
                    />
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      </section>
    </div>
  );
}
