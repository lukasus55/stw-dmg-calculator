import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CalculatorWorkspace } from "@/components/calculator/CalculatorWorkspace";
import { WEAPONS } from "@/lib/stw";

export const metadata: Metadata = {
  title: "Weapon Damage & DPS Calculator",
  description:
    "Interactive Fortnite: Save the World weapon workbench for Ore vs. Crystal evolutions, Superchargers, perk synergies, Affliction DoT, and elemental effectiveness.",
};

const MATERIAL_SLUGS = [
  "brightcore-ore",
  "obsidian-ore",
  "sunbeam-crystal",
  "shadowshard-crystal",
  "weapon-supercharger",
];

function resolveLocalAssets() {
  const weaponIcons: Record<string, string | null> = {};
  for (const w of WEAPONS) {
    const filePath = path.join(process.cwd(), "public", "images", "weapons", `${w.slug}.png`);
    weaponIcons[w.slug] = fs.existsSync(filePath)
      ? `/images/weapons/${w.slug}.png`
      : null;
  }

  const materialIcons: Record<string, string | null> = {};
  for (const slug of MATERIAL_SLUGS) {
    const filePath = path.join(process.cwd(), "public", "images", "materials", `${slug}.png`);
    materialIcons[slug] = fs.existsSync(filePath)
      ? `/images/materials/${slug}.png`
      : null;
  }

  return { weaponIcons, materialIcons };
}

async function CalculatorLoader({
  searchParams,
}: {
  searchParams: PageProps<"/calculator">["searchParams"];
}) {
  const params = await searchParams;
  const initialWeaponSlug =
    typeof params.weapon === "string" ? params.weapon : undefined;
  const { weaponIcons, materialIcons } = resolveLocalAssets();

  return (
    <CalculatorWorkspace
      weapons={WEAPONS}
      weaponIcons={weaponIcons}
      materialIcons={materialIcons}
      initialWeaponSlug={initialWeaponSlug}
    />
  );
}

export default function CalculatorPage({
  searchParams,
}: PageProps<"/calculator">) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-5">
      <div className="space-y-1">
        <h1 className="font-header font-extrabold text-2xl sm:text-3xl text-foreground">
          Weapon Damage &amp; DPS Workbench
        </h1>
        <p className="text-xs sm:text-sm text-muted">
          Hover any evolution, perk, or rarity tier to preview live damage deltas.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="p-6 border border-border rounded-sm bg-surface text-sm text-muted">
            Loading workbench...
          </div>
        }
      >
        <CalculatorLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
