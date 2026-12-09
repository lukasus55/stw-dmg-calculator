import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { WeaponCatalog } from "@/components/weapons/WeaponCatalog";
import { scoreWeaponCatalog, WEAPONS } from "@/lib/stw";

export const metadata: Metadata = {
  title: "Weapon Schematic Database",
  description:
    "Searchable Fortnite: Save the World weapon schematic database with calculated Weapon Scores, perk pools, and Tier 5 crafting costs.",
};

function resolveWeaponIcons(): Record<string, string | null> {
  const icons: Record<string, string | null> = {};
  for (const w of WEAPONS) {
    if (w.iconPath) {
      const candidate = path.join(process.cwd(), "public", w.iconPath.replace(/^\/+/, ""));
      if (fs.existsSync(candidate)) {
        icons[w.slug] = w.iconPath;
        continue;
      }
    }
    const filePath = path.join(process.cwd(), "public", "images", "weapons", `${w.slug}.png`);
    icons[w.slug] = fs.existsSync(filePath) ? `/images/weapons/${w.slug}.png` : null;
  }
  return icons;
}

export default function WeaponsPage() {
  const weaponIcons = resolveWeaponIcons();
  const scores = scoreWeaponCatalog(WEAPONS);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-1">
        <h1 className="font-header font-normal text-2xl sm:text-3xl text-foreground">
          Weapon Schematic Database
        </h1>
        <p className="text-sm text-muted">
          Searchable Fortnite: Save the World weapon schematic database.
        </p>
      </div>

      <WeaponCatalog weapons={WEAPONS} weaponIcons={weaponIcons} scores={scores} />
    </div>
  );
}
