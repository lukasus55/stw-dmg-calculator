import fs from "node:fs";
import path from "node:path";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ElementIcon } from "@/components/stw/ElementIcon";
import { Button } from "@/components/ui/Button";
import { GameAssetImage } from "@/components/ui/GameAssetImage";
import { PerkPoolItem, SixthPerkPoolItem } from "@/components/weapons/PerkPoolItem";
import { TermTooltip } from "@/components/weapons/TermTooltip";
import {
  getWeaponBySlug,
  scoreWeaponCatalog,
  WEAPONS,
  type AmmoType,
  type Rarity,
} from "@/lib/stw";

export function generateStaticParams() {
  return WEAPONS.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/weapons/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const weapon = getWeaponBySlug(slug);
  if (!weapon) {
    return { title: "Weapon Not Found" };
  }
  return {
    title: `${weapon.name} — Schematic Stats & Score`,
    description: weapon.description,
  };
}

const RARITY_TEXT_CLASS: Record<Rarity, string> = {
  common: "text-rarity-common",
  uncommon: "text-rarity-uncommon",
  rare: "text-rarity-rare",
  epic: "text-rarity-epic",
  legendary: "text-rarity-legendary",
  mythic: "text-rarity-mythic",
};

function resolvePublicAsset(relPath: string): string | null {
  const fullPath = path.join(process.cwd(), "public", relPath);
  return fs.existsSync(fullPath) ? `/${relPath}` : null;
}

function getAmmoIconPath(ammoType: AmmoType): string | null {
  if (ammoType === "light" || ammoType === "medium") return "/images/ammo/light.png";
  if (ammoType === "heavy") return "/images/ammo/heavy.png";
  if (ammoType === "shells") return "/images/ammo/shell.png";
  if (ammoType === "energy") return "/images/ammo/cell.png";
  if (ammoType === "rockets") return "/images/categories/ammo.png";
  return null;
}

function getCraftingMaterialIcon(name: string): string | null {
  const lower = name.toLowerCase();
  if (lower.includes("sunbeam")) return "/images/materials/sunbeam-crystal.png";
  if (lower.includes("brightcore")) return "/images/materials/brightcore-ore.png";
  if (lower.includes("shadowshard")) return "/images/materials/shadowshard-crystal.png";
  if (lower.includes("obsidian")) return "/images/materials/obsidian-ore.png";
  if (lower.includes("powercell")) return "/images/items/active-powercell.png";
  if (lower.includes("quartz")) return "/images/items/crystal-white.png";
  if (lower.includes("blast powder")) return "/images/items/gunpowder.png";
  if (lower.includes("efficient mechanical")) return "/images/items/items-mechanicalparts-06.png";
  if (lower.includes("sleek mechanical")) return "/images/items/items-mechanicalparts-04.png";
  if (lower.includes("carved twine")) return "/images/items/items-twine-05.png";
  if (lower.includes("oxidized mineral")) return "/images/items/items-mineralpowder-05.png";
  return null;
}

export default async function WeaponDetailPage({
  params,
}: PageProps<"/weapons/[slug]">) {
  const { slug } = await params;
  const weapon = getWeaponBySlug(slug);
  if (!weapon) {
    notFound();
  }

  const weaponIconSrc = resolvePublicAsset(`images/weapons/${weapon.slug}.png`);
  const categoryIconSrc =
    weapon.category === "melee" ? "/images/categories/melee.png" : "/images/categories/ranged.png";
  const ammoIconSrc = getAmmoIconPath(weapon.ammoType);
  const highestRarity = weapon.rarities[weapon.rarities.length - 1];
  const score = scoreWeaponCatalog(WEAPONS)[weapon.slug];
  const evolutionIconSrc =
    score.benchmarkEvolution === "crystal"
      ? "/images/materials/sunbeam-crystal.png"
      : "/images/materials/brightcore-ore.png";

  const baseStatRows = [
    { label: "Base Damage", value: weapon.baseStats.baseDamage.toString() },
    {
      label: "Crit Chance / Damage",
      value: `${Math.round(weapon.baseStats.baseCritChance * 100)}% / +${Math.round(weapon.baseStats.baseCritDamage * 100)}%`,
    },
    { label: "Fire / Attack Rate", value: `${weapon.baseStats.fireRate.toFixed(2)}/s` },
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
    { label: "Base Impact", value: weapon.baseStats.baseImpact.toLocaleString("en-US") },
    { label: "Base Durability", value: weapon.baseStats.baseDurability.toString() },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-5">
      {/* Hero Header */}
      <header className="pb-5 border-b border-border flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="flex items-start gap-5">
          {weaponIconSrc ? (
            <GameAssetImage
              src={weaponIconSrc}
              alt={`${weapon.name} schematic`}
              size={96}
              glowRarity={highestRarity}
            />
          ) : null}

          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="font-header font-bold text-2xl sm:text-3xl text-foreground">
                {weapon.name}
              </h1>
              <span className={`text-xs font-medium capitalize ${RARITY_TEXT_CLASS[highestRarity]}`}>
                {highestRarity}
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
      </header>

      {/* Row 1: Base Statistics (Left) + Crafting Cost & Score Breakdown (Right, 2 separate cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        <section className="border border-border bg-surface p-4 space-y-2.5">
          <h2 className="font-header font-bold text-sm text-foreground">
            Base Statistics (Level 1)
          </h2>
          <div className="divide-y divide-border">
            {baseStatRows.map((row) => (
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
              {weapon.craftingCostTier5.map((mat) => {
                const matIcon = getCraftingMaterialIcon(mat.name);
                return (
                  <div
                    key={mat.name}
                    className="py-1.5 flex items-center justify-between text-sm first:pt-1 last:pb-0"
                  >
                    <span className="inline-flex items-center gap-2.5 text-muted">
                      {matIcon ? (
                        <Image
                          src={matIcon}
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
                );
              })}
            </div>
          </section>

          <section className="border border-border bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-header font-bold text-sm text-foreground">
                Score Breakdown (PL 130)
              </h2>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                <Image
                  src={evolutionIconSrc}
                  alt=""
                  width={16}
                  height={16}
                  aria-hidden="true"
                  className="object-contain"
                />
                <span>
                  {score.benchmarkEvolution === "crystal" ? "Sunbeam Crystal" : "Brightcore Ore"}
                </span>
              </span>
            </div>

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

      {/* Row 2: Valid Perk Pools with Optimal Highlight */}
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
            const optimalPerk = score.bestPerks[idx]?.type;
            return (
              <div
                key={idx}
                className="py-2 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 first:pt-1"
              >
                <div className="w-20 text-xs text-muted shrink-0">
                  Slot {idx + 1}
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                  {pool.map((perk) => (
                    <PerkPoolItem
                      key={perk}
                      type={perk}
                      isOptimal={perk === optimalPerk}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          <div className="py-2 pb-0 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
            <div className="w-20 text-xs text-muted shrink-0">6th Perk</div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              {weapon.sixthPerks.map((sp) => (
                <SixthPerkPoolItem
                  key={sp.type}
                  label={sp.label}
                  description={sp.description}
                  isOptimal={sp.type === score.bestSixthPerk}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
