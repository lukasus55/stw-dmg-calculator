import type { Metadata } from "next";
import { CalculatorWorkspace } from "@/components/calculator/CalculatorWorkspace";
import { WEAPONS } from "@/lib/stw";

export const metadata: Metadata = {
  title: "Weapon Damage & DPS Calculator",
  description:
    "Configure Fortnite: Save the World weapon rarity, level, Ore vs. Crystal evolution, Superchargers, perks, and F.O.R.T. stats to calculate Hit #1 vs. Hit #2+ DPS and Affliction DoT.",
};

export default async function CalculatorPage({
  searchParams,
}: PageProps<"/calculator">) {
  const params = await searchParams;
  const initialWeaponSlug =
    typeof params.weapon === "string" ? params.weapon : undefined;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-1">
        <h1 className="font-header font-extrabold text-2xl sm:text-3xl text-foreground">
          Weapon Damage &amp; DPS Calculator
        </h1>
        <p className="text-sm text-muted">
          Configure schematic evolution, perks, and F.O.R.T. stats to inspect
          exact per-shot damage, conditional combos, and elemental multipliers.
        </p>
      </div>

      <CalculatorWorkspace
        weapons={WEAPONS}
        initialWeaponSlug={initialWeaponSlug}
      />
    </div>
  );
}
