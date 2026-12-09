import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WeaponDetailWorkbench } from "@/components/weapons/WeaponDetailWorkbench";
import {
  computeCatalogBenchmarks,
  findOptimalWeaponLoadout,
  getWeaponBySlug,
  normalizeLoadoutScore,
  WEAPONS,
  type AmmoType,
  type EvolutionPath,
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
    title: `${weapon.name} - Schematic Stats & Score`,
    description: weapon.description,
  };
}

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

  const weaponIconSrc =
    (weapon.iconPath ? resolvePublicAsset(weapon.iconPath.replace(/^\/+/, "")) : null) ??
    resolvePublicAsset(`images/weapons/${weapon.slug}.png`);
  const categoryIconSrc =
    weapon.category === "melee" ? "/images/categories/melee.png" : "/images/categories/ranged.png";
  const ammoIconSrc = getAmmoIconPath(weapon.ammoType);
  const highestRarity = weapon.rarities[weapon.rarities.length - 1];

  const craftingMaterials = weapon.craftingCostTier5.map((mat) => ({
    name: mat.name,
    amount: mat.amount,
    iconSrc: getCraftingMaterialIcon(mat.name),
  }));

  // Single-pass catalog benchmarks for instant rendering and live client recalculation.
  const benchmarks = computeCatalogBenchmarks(WEAPONS);
  const defaultEvo: EvolutionPath = weapon.supportsCrystalEvolution ? "crystal" : "ore";
  const oreScore = normalizeLoadoutScore(
    findOptimalWeaponLoadout(weapon, { rarity: highestRarity, level: 50, evolution: "ore" }),
    benchmarks
  );
  const crystalScore = weapon.supportsCrystalEvolution
    ? normalizeLoadoutScore(
        findOptimalWeaponLoadout(weapon, { rarity: highestRarity, level: 50, evolution: "crystal" }),
        benchmarks
      )
    : null;

  const initialEvolution: EvolutionPath =
    crystalScore && crystalScore.overallScore >= oreScore.overallScore ? defaultEvo : "ore";
  const initialOptimal = initialEvolution === "crystal" && crystalScore ? crystalScore : oreScore;

  return (
    <WeaponDetailWorkbench
      weapon={weapon}
      weaponIconSrc={weaponIconSrc}
      categoryIconSrc={categoryIconSrc}
      ammoIconSrc={ammoIconSrc}
      craftingMaterials={craftingMaterials}
      benchmarks={benchmarks}
      initialRarity={highestRarity}
      initialEvolution={initialEvolution}
      initialOptimalPerks={initialOptimal.bestPerks}
      initialOptimalSixthPerk={initialOptimal.bestSixthPerk}
    />
  );
}
