"use client";

import { ArrowUpRight, FileText } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { GameAssetImage } from "@/components/ui/GameAssetImage";
import { Input } from "@/components/ui/Input";
import { ToggleGroup } from "@/components/ui/ToggleGroup";
import type { WeaponCategory, WeaponSchematic } from "@/lib/stw";

interface WeaponCatalogProps {
  weapons: WeaponSchematic[];
  weaponIcons: Record<string, string | null>;
}

export function WeaponCatalog({ weapons, weaponIcons }: WeaponCatalogProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | WeaponCategory>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return weapons.filter((w) => {
      if (category !== "all" && w.category !== category) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.subClass.toLowerCase().includes(q) ||
        w.set.toLowerCase().includes(q)
      );
    });
  }, [weapons, query, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-5">
        <div className="w-full sm:max-w-xs">
          <Input
            id="weapon-search"
            label="Search schematics"
            placeholder="Name, class, or set..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="font-sans"
          />
        </div>
        <ToggleGroup
          label="Category"
          value={category}
          onChange={setCategory}
          options={[
            { value: "all", label: "All" },
            { value: "ranged", label: "Ranged" },
            { value: "melee", label: "Melee" },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted py-8">
          No weapon schematics match the current filter.
        </p>
      ) : (
        <div className="overflow-x-auto border border-border bg-surface">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-muted">
                <th className="py-2.5 px-4 font-bold">Weapon</th>
                <th className="py-2.5 px-4 font-bold">Class</th>
                <th className="py-2.5 px-4 font-bold">Score</th>
                <th className="py-2.5 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((weapon) => {
                const iconSrc = weaponIcons[weapon.slug];
                const highestRarity = weapon.rarities[weapon.rarities.length - 1];
                return (
                  <tr
                    key={weapon.id}
                    className="border-b border-border last:border-b-0"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {iconSrc ? (
                          <GameAssetImage
                            src={iconSrc}
                            alt={`${weapon.name} schematic`}
                            size={44}
                            glowRarity={highestRarity}
                          />
                        ) : null}
                        <div>
                          <Link
                            href={`/weapons/${weapon.slug}`}
                            className="font-bold text-foreground hover:underline cursor-pointer"
                          >
                            {weapon.name}
                          </Link>
                          <div className="text-xs text-muted">{weapon.set}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 capitalize text-foreground">
                      {weapon.subClass}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-muted">
                      —
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/weapons/${weapon.slug}`}
                          className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium tracking-wide bg-surface-muted text-foreground hover:bg-border transition-colors cursor-pointer active:scale-[0.98]"
                        >
                          <FileText className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
                          <span>View Schematic</span>
                        </Link>
                        <Link
                          href={`/calculator?weapon=${weapon.slug}`}
                          className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium tracking-wide bg-primary text-primary-foreground hover:opacity-90 transition-opacity cursor-pointer active:scale-[0.98]"
                        >
                          <span>Open in Calculator</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
