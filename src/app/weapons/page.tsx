import type { Metadata } from "next";
import { WeaponCatalog } from "@/components/weapons/WeaponCatalog";
import { WEAPONS } from "@/lib/stw";

export const metadata: Metadata = {
  title: "Weapon Schematic Wiki",
  description:
    "Searchable Fortnite: Save the World weapon schematic database with base stats, valid perk pools, and Tier 5 crafting costs.",
};

export default function WeaponsPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-1">
        <h1 className="font-header font-extrabold text-2xl sm:text-3xl text-foreground">
          Weapon Schematic Wiki
        </h1>
        <p className="text-sm text-muted">
          Base level 1 statistics, valid perk slots, and crafting requirements
          for Fortnite: Save the World schematics.
        </p>
      </div>

      <WeaponCatalog weapons={WEAPONS} />
    </div>
  );
}
