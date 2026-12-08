import Link from "next/link";
import { Calculator, Database, Layers, ShieldAlert } from "lucide-react";
import { ElementIcon } from "@/components/stw/ElementIcon";
import { Badge } from "@/components/ui/Badge";
import { ELEMENTAL_MATRIX, WEAPONS, type ElementType, type HuskElement } from "@/lib/stw";

const ELEMENTS: ElementType[] = ["physical", "energy", "fire", "water", "nature"];
const HUSK_ELEMENTS: HuskElement[] = ["physical", "fire", "water", "nature"];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-border bg-background">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <div className="max-w-3xl space-y-5">
            <h1 className="font-header font-extrabold text-3xl sm:text-5xl tracking-tight text-foreground leading-tight">
              Fortnite: Save the World Weapon Damage Calculator & Schematic Wiki
            </h1>
            <p className="text-base sm:text-lg text-muted leading-relaxed">
              In-game schematic screens hide critical math: Crit Rating diminishing
              returns, Ore vs. Crystal trade-offs, conditional 5th+6th perk combos,
              and Affliction DoT scaling. Inspect exact numbers in one transparent
              reference tool.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/calculator"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-primary text-primary-foreground border border-primary rounded-sm hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Calculator className="w-4 h-4" aria-hidden="true" />
                <span>Open Damage Calculator</span>
              </Link>
              <Link
                href="/weapons"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-surface text-foreground border border-border rounded-sm hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <Database className="w-4 h-4" aria-hidden="true" />
                <span>Browse Weapon Wiki ({WEAPONS.length})</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Key Mechanics Section */}
      <section className="border-b border-border bg-surface">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-header font-bold text-base text-foreground">
              <Layers className="w-4 h-4 text-muted" aria-hidden="true" />
              <h2>Hit #1 vs. Hit #2+ Combos</h2>
            </div>
            <p className="text-sm text-muted leading-relaxed">
              Pairing a 6th perk like Causes Affliction or Snare with a matching
              5th conditional perk (+45% Damage) only boosts subsequent hits on the
              same target. The calculator separates both states explicitly.
            </p>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-header font-bold text-base text-foreground">
              <ShieldAlert className="w-4 h-4 text-muted" aria-hidden="true" />
              <h2>Affliction DoT &amp; Superchargers</h2>
            </div>
            <p className="text-sm text-muted leading-relaxed">
              Evaluates 6-second Affliction ticks (including crit-capable ticks
              via Tech, Offense, and Hero Ability Damage) alongside Weapon
              Supercharger scaling from PL 130 up to PL 144.
            </p>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-header font-bold text-base text-foreground">
              <Calculator className="w-4 h-4 text-muted" aria-hidden="true" />
              <h2>Ore vs. Crystal Trade-offs</h2>
            </div>
            <p className="text-sm text-muted leading-relaxed">
              Models Tier 4 and Tier 5 evolution modifiers: Shadowshard and
              Sunbeam grant +20% damage per shot at the cost of -10% fire rate
              and -20% durability compared to Obsidian and Brightcore.
            </p>
          </div>
        </div>
      </section>

      {/* Elemental Matrix Reference Section */}
      <section className="bg-background">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <div className="space-y-1">
            <h2 className="font-header font-extrabold text-xl text-foreground">
              Elemental Effectiveness Matrix
            </h2>
            <p className="text-sm text-muted">
              Damage multiplier applied based on weapon element vs. target husk
              element (Water beats Fire, Fire beats Nature, Nature beats Water).
            </p>
          </div>

          <div className="overflow-x-auto border border-border rounded-sm bg-surface">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted">
                  <th className="py-2.5 px-4 font-bold text-foreground">
                    Weapon Element
                  </th>
                  {HUSK_ELEMENTS.map((husk) => (
                    <th key={husk} className="py-2.5 px-4 font-bold text-foreground capitalize">
                      vs. {husk} Husk
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ELEMENTS.map((el) => (
                  <tr key={el} className="border-b border-border last:border-b-0">
                    <td className="py-2.5 px-4">
                      <div className="inline-flex items-center gap-2">
                        <ElementIcon element={el} className="w-4 h-4" />
                        <Badge tone={el}>{el}</Badge>
                      </div>
                    </td>
                    {HUSK_ELEMENTS.map((husk) => {
                      const mult = ELEMENTAL_MATRIX[el][husk];
                      return (
                        <td
                          key={husk}
                          className="py-2.5 px-4 font-mono tabular-nums text-foreground"
                        >
                          {Math.round(mult * 100)}%
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
