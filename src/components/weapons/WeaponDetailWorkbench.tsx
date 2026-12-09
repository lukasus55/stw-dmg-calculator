"use client";

import { RotateCcw, Star } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { useCombatSettings } from "@/components/settings/SettingsContext";
import { ElementIcon } from "@/components/stw/ElementIcon";
import { Button } from "@/components/ui/Button";
import { GameAssetImage } from "@/components/ui/GameAssetImage";
import { ToggleGroup } from "@/components/ui/ToggleGroup";
import { PerkPoolItem, SixthPerkPoolItem } from "@/components/weapons/PerkPoolItem";
import { TermTooltip } from "@/components/weapons/TermTooltip";
import {
  calculateWeaponDamage,
  computeCatalogBenchmarks,
  evaluatePerkLoadoutScore,
  findOptimalWeaponLoadout,
  getEffectivePowerLevel,
  getLevelMultiplier,
  normalizeLoadoutScore,
  UNLOCKED_PERK_SLOTS_BY_RARITY,
  WEAPONS,
  type CatalogBenchmarks,
  type EvolutionPath,
  type PerkStatType,
  type Rarity,
  type SelectedPerk,
  type SixthPerkType,
  type WeaponSchematic,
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
  benchmarks: CatalogBenchmarks;
  initialRarity: Rarity;
  initialEvolution: EvolutionPath;
  initialOptimalPerks: SelectedPerk[];
  initialOptimalSixthPerk: SixthPerkType;
}

export function WeaponDetailWorkbench({
  weapon,
  weaponIconSrc,
  categoryIconSrc,
  ammoIconSrc,
  craftingMaterials,
  benchmarks,
  initialRarity,
  initialEvolution,
  initialOptimalPerks,
  initialOptimalSixthPerk,
}: WeaponDetailWorkbenchProps) {
  const { settings, isDefault } = useCombatSettings();
  const [rarity, setRarity] = useState<Rarity>(initialRarity);
  const [tier, setTier] = useState<TierNumber>("5");
  const [evolution, setEvolution] = useState<EvolutionPath>(initialEvolution);
  const [customPerks, setCustomPerks] = useState<SelectedPerk[] | null>(null);
  const [customSixthPerk, setCustomSixthPerk] = useState<SixthPerkType | null>(null);

  const canChooseCrystal =
    weapon.supportsCrystalEvolution && (tier === "4" || tier === "5");
  const effectiveEvolution: EvolutionPath = canChooseCrystal ? evolution : "ore";
  const level = TIER_LEVEL[tier];

  // Recompute optimal roll for current rarity/tier/evolution/settings when needed.
  const optimalRaw = useMemo(() => {
    if (
      rarity === initialRarity &&
      tier === "5" &&
      effectiveEvolution === initialEvolution &&
      isDefault
    ) {
      return {
        perks: initialOptimalPerks,
        sixthPerk: initialOptimalSixthPerk,
      };
    }
    return findOptimalWeaponLoadout(weapon, {
      rarity,
      level,
      evolution: effectiveEvolution,
      offense: settings.offense,
      tech: settings.tech,
      heroAbilityDamage: settings.heroAbilityDamage,
      headshotRate: settings.headshotRate,
      elementMix: settings.elementMix,
      mistMonsterShare: settings.mistMonsterShare,
    });
  }, [
    weapon,
    rarity,
    tier,
    level,
    effectiveEvolution,
    settings,
    isDefault,
    initialRarity,
    initialEvolution,
    initialOptimalPerks,
    initialOptimalSixthPerk,
  ]);

  const activePerks = customPerks ?? optimalRaw.perks;
  const activeSixthPerk = customSixthPerk ?? optimalRaw.sixthPerk;
  const isCustomRoll = customPerks !== null || customSixthPerk !== null;

  const activeBenchmarks = useMemo(() => {
    if (isDefault) return benchmarks;
    return computeCatalogBenchmarks(WEAPONS, {
      offense: settings.offense,
      tech: settings.tech,
      heroAbilityDamage: settings.heroAbilityDamage,
      headshotRate: settings.headshotRate,
      elementMix: settings.elementMix,
      mistMonsterShare: settings.mistMonsterShare,
    });
  }, [isDefault, benchmarks, settings]);

  const score = useMemo(() => {
    const raw = evaluatePerkLoadoutScore(weapon, activePerks, activeSixthPerk, {
      rarity,
      level,
      evolution: effectiveEvolution,
      offense: settings.offense,
      tech: settings.tech,
      heroAbilityDamage: settings.heroAbilityDamage,
      headshotRate: settings.headshotRate,
      elementMix: settings.elementMix,
      mistMonsterShare: settings.mistMonsterShare,
    });
    return normalizeLoadoutScore(raw, activeBenchmarks);
  }, [weapon, activePerks, activeSixthPerk, rarity, level, effectiveEvolution, settings, activeBenchmarks]);

  const calcResult = useMemo(() => {
    return calculateWeaponDamage(weapon, {
      rarity,
      level,
      evolution: effectiveEvolution,
      perks: activePerks,
      sixthPerk: activeSixthPerk,
      offense: settings.offense,
      tech: settings.tech,
      heroAbilityDamage: settings.heroAbilityDamage,
      headshotRate: settings.headshotRate,
      targetElement: settings.elementMix === "fire" || settings.elementMix === "water" || settings.elementMix === "nature" ? settings.elementMix : "physical",
      targetIsMistMonster: settings.mistMonsterShare >= 0.5,
      includeFortStats: true,
    });
  }, [weapon, rarity, level, effectiveEvolution, activePerks, activeSixthPerk, settings]);

  const variant = weapon.rarityVariants?.[rarity];
  const displayName = variant?.name ?? weapon.name;
  const displayIconSrc = variant?.iconPath ?? weaponIconSrc;
  const powerLevel = getEffectivePowerLevel(rarity, level);
  const unlockedSlotsByRarity = UNLOCKED_PERK_SLOTS_BY_RARITY[rarity];

  const scaledStats = useMemo(() => {
    const baseImp = variant?.baseImpact ?? weapon.baseStats.baseImpact;
    const impact = Math.round(baseImp * getLevelMultiplier(level));
    const shotsBeforeBreak = weapon.baseStats.durabilityPerUse
      ? Math.round(calcResult.effectiveDurability / weapon.baseStats.durabilityPerUse)
      : null;

    return [
      { label: "Damage", value: Math.round(calcResult.firstHit.bodyShot).toLocaleString("en-US") },
      {
        label: "Crit Chance / Damage",
        value: `${Math.round(calcResult.totalCritChance * 100)}% / +${Math.round(calcResult.totalCritDamage * 100)}%`,
      },
      { label: "Fire / Attack Rate", value: `${calcResult.effectiveFireRate.toFixed(2)}/s` },
      {
        label: "Headshot Multiplier",
        value: weapon.baseStats.headshotMultiplier
          ? `${weapon.baseStats.headshotMultiplier}x`
          : "N/A",
      },
      {
        label: "Magazine Size",
        value:
          calcResult.effectiveMagazineSize !== null
            ? `${calcResult.effectiveMagazineSize}`
            : "N/A",
      },
      {
        label: "Reload Time",
        value:
          calcResult.effectiveReloadTime !== null
            ? `${calcResult.effectiveReloadTime.toFixed(2)}s`
            : "N/A",
      },
      { label: "Impact", value: impact.toLocaleString("en-US") },
      { label: "Durability", value: Math.round(calcResult.effectiveDurability).toString() },
      ...(shotsBeforeBreak !== null
        ? [{ label: "Shots Before Breakage", value: shotsBeforeBreak.toLocaleString("en-US") }]
        : []),
    ];
  }, [weapon, variant, level, calcResult]);

  function handleSelectPerk(slotIdx: number, perkType: PerkStatType) {
    const base = [...(customPerks ?? optimalRaw.perks)];
    base[slotIdx] = { type: perkType, rarity: "legendary" };
    setCustomPerks(base);
  }

  function handleResetToOptimal() {
    setCustomPerks(null);
    setCustomSixthPerk(null);
  }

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

          <div className="md:text-right shrink-0">
            <div className="text-xs text-muted">
              <TermTooltip term="weapon_score" label="Weapon Score" />
            </div>
            <div className="tabular-nums font-bold text-3xl text-foreground">
              {score.overallScore.toFixed(2)}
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
            Statistics (Tier {tier} · PL {powerLevel} · Offense {settings.offense.toLocaleString("en-US")})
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

      {/* Row 2: Interactive Perk Pools */}
      <section className="border border-border bg-surface p-4 space-y-3">
        <div className="min-h-8 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-header font-bold text-sm text-foreground">
            Perks (Slots 1-5 &amp; 6th Perk)
          </h2>
          {isCustomRoll ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleResetToOptimal}
              icon={<RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />}
              iconSide="left"
            >
              Reset to Optimal
            </Button>
          ) : (
            <span className="text-xs text-muted">
              Optimal God Roll selected · Click any perk to customize
            </span>
          )}
        </div>

        <div className="divide-y divide-border">
          {weapon.perkPools.map((pool, idx) => {
            const unlockLvl = SLOT_UNLOCK_LEVELS[idx];
            const lockedByRarity = idx >= unlockedSlotsByRarity;
            const lockedByLevel = level < unlockLvl;
            const isLocked = lockedByRarity || lockedByLevel;
            const selectedType = activePerks[idx]?.type;
            const optimalType = optimalRaw.perks[idx]?.type;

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
                      isSelected={!isLocked && perk === selectedType}
                      isOptimal={!isLocked && perk === optimalType}
                      disabled={isLocked}
                      onSelect={() => handleSelectPerk(idx, perk)}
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
                      isSelected={!isLocked && sp.type === activeSixthPerk}
                      isOptimal={!isLocked && sp.type === optimalRaw.sixthPerk}
                      disabled={isLocked}
                      onSelect={() => setCustomSixthPerk(sp.type)}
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
