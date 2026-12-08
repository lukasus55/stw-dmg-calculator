"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { ToggleGroup } from "@/components/ui/ToggleGroup";
import { WeaponCategoryIcon } from "@/components/weapons/WeaponCategoryIcon";
import type { WeaponCategory, WeaponSchematic } from "@/lib/stw";

interface WeaponCatalogProps {
  weapons: WeaponSchematic[];
}

export function WeaponCatalog({ weapons }: WeaponCatalogProps) {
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
        <div className="overflow-x-auto border border-border rounded-sm bg-surface">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-muted">
                <th className="py-2.5 px-4 font-bold">Weapon</th>
                <th className="py-2.5 px-4 font-bold">Class</th>
                <th className="py-2.5 px-4 font-bold">Base DMG</th>
                <th className="py-2.5 px-4 font-bold">Crit</th>
                <th className="py-2.5 px-4 font-bold">Fire Rate</th>
                <th className="py-2.5 px-4 font-bold">Status</th>
                <th className="py-2.5 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((weapon) => (
                <tr
                  key={weapon.id}
                  className="border-b border-border last:border-b-0"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <WeaponCategoryIcon subClass={weapon.subClass} />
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
                  <td className="py-3 px-4 font-mono tabular-nums text-foreground">
                    {weapon.baseStats.baseDamage}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-foreground">
                    {Math.round(weapon.baseStats.baseCritChance * 100)}% / +
                    {Math.round(weapon.baseStats.baseCritDamage * 100)}%
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-foreground">
                    {weapon.baseStats.fireRate.toFixed(2)}/s
                  </td>
                  <td className="py-3 px-4">
                    <Badge tone="neutral">{weapon.dataStatus}</Badge>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    <Link
                      href={`/weapons/${weapon.slug}`}
                      className="inline-block px-2.5 py-1 text-xs font-bold border border-border rounded-sm bg-surface hover:bg-surface-muted transition-colors cursor-pointer"
                    >
                      View Schematic
                    </Link>
                    <Link
                      href={`/calculator?weapon=${weapon.slug}`}
                      className="inline-block px-2.5 py-1 text-xs font-bold border border-primary rounded-sm bg-primary text-primary-foreground hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      Open in Calculator
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
