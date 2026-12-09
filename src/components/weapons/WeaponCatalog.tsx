"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, ArrowUpRight, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { GameAssetImage } from "@/components/ui/GameAssetImage";
import { Input } from "@/components/ui/Input";
import { RichPopoverSelect } from "@/components/ui/RichPopoverSelect";
import { ToggleGroup } from "@/components/ui/ToggleGroup";
import type { WeaponCategory, WeaponSchematic, WeaponScoreResult, WeaponSubClass } from "@/lib/stw";

const PAGE_SIZE = 20;

type SortField = "name" | "subClass" | "score";
type SortDirection = "asc" | "desc";

interface SortState {
  field: SortField;
  direction: SortDirection;
}

const SUBCLASS_LABELS: Record<WeaponSubClass, string> = {
  assault: "Assault",
  smg: "SMG",
  shotgun: "Shotgun",
  pistol: "Pistol",
  sniper: "Sniper",
  bow: "Bow",
  launcher: "Launcher",
  sword: "Sword",
  scythe: "Scythe",
  axe: "Axe",
  hardware: "Hardware",
  spear: "Spear",
  club: "Club",
};

interface WeaponCatalogProps {
  weapons: WeaponSchematic[];
  weaponIcons: Record<string, string | null>;
  scores: Record<string, WeaponScoreResult>;
}

export function WeaponCatalog({ weapons, weaponIcons, scores }: WeaponCatalogProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | WeaponCategory>("all");
  const [subClass, setSubClass] = useState<"all" | WeaponSubClass>("all");
  const [sort, setSort] = useState<SortState | null>(null);
  const [page, setPage] = useState(1);

  const availableSubClasses = useMemo(() => {
    const seen = new Set<WeaponSubClass>();
    for (const w of weapons) {
      if (category === "all" || w.category === category) {
        seen.add(w.subClass);
      }
    }
    return Array.from(seen);
  }, [weapons, category]);

  const activeSubClass =
    subClass !== "all" && !availableSubClasses.includes(subClass) ? "all" : subClass;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = weapons.filter((w) => {
      if (category !== "all" && w.category !== category) return false;
      if (activeSubClass !== "all" && w.subClass !== activeSubClass) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.subClass.toLowerCase().includes(q) ||
        w.set.toLowerCase().includes(q)
      );
    });

    if (!sort) return list;

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sort.field === "name") {
        cmp = a.name.localeCompare(b.name);
      } else if (sort.field === "subClass") {
        cmp = a.subClass.localeCompare(b.subClass);
      } else {
        const sa = scores[a.slug]?.overallScore ?? -1;
        const sb = scores[b.slug]?.overallScore ?? -1;
        cmp = sa - sb;
      }
      return sort.direction === "asc" ? cmp : -cmp;
    });
  }, [weapons, query, category, activeSubClass, sort, scores]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  function handleSortClick(field: SortField) {
    const initialDir: SortDirection = field === "score" ? "desc" : "asc";
    const oppositeDir: SortDirection = initialDir === "asc" ? "desc" : "asc";

    setSort((prev) => {
      if (!prev || prev.field !== field) {
        return { field, direction: initialDir };
      }
      if (prev.direction === initialDir) {
        return { field, direction: oppositeDir };
      }
      return null;
    });
    setPage(1);
  }

  function renderSortIcon(field: SortField) {
    if (!sort || sort.field !== field) {
      return <ArrowUpDown className="w-3 h-3 opacity-40 group-hover:opacity-90" aria-hidden="true" />;
    }
    return sort.direction === "asc" ? (
      <ArrowUp className="w-3 h-3 text-foreground" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3 h-3 text-foreground" aria-hidden="true" />
    );
  }

  function getAriaSort(field: SortField): "ascending" | "descending" | "none" {
    if (!sort || sort.field !== field) return "none";
    return sort.direction === "asc" ? "ascending" : "descending";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-5">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3 flex-1">
          <div className="w-full sm:max-w-xs">
            <Input
              id="weapon-search"
              label="Search schematics"
              placeholder="Name, class, or set..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              className="font-sans"
            />
          </div>
          <div className="w-full sm:w-44 flex flex-col gap-1">
            <span className="text-xs font-normal text-muted">Class</span>
            <RichPopoverSelect<"all" | WeaponSubClass>
              ariaLabel="Filter by weapon class"
              value={activeSubClass}
              options={[
                { value: "all", label: "All Classes" },
                ...availableSubClasses.map((sc) => ({
                  value: sc,
                  label: SUBCLASS_LABELS[sc],
                })),
              ]}
              panelClassName="w-48"
              triggerClassName="px-2.5 py-1.5"
              onChange={(next) => {
                setSubClass(next);
                setPage(1);
              }}
              triggerContent={
                <span className="text-sm text-foreground truncate">
                  {activeSubClass === "all" ? "All Classes" : SUBCLASS_LABELS[activeSubClass]}
                </span>
              }
            />
          </div>
        </div>

        <ToggleGroup
          label="Category"
          value={category}
          onChange={(next) => {
            setCategory(next);
            setSubClass("all");
            setPage(1);
          }}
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
        <div className="space-y-4">
          <div className="overflow-x-auto border border-border bg-surface">
            <table className="w-full table-fixed min-w-[680px] text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-muted">
                  <th className="w-[40%] py-2.5 px-4 font-normal" aria-sort={getAriaSort("name")}>
                    <button
                      type="button"
                      onClick={() => handleSortClick("name")}
                      className={`group inline-flex items-center gap-1.5 uppercase tracking-wider cursor-pointer transition-colors hover:text-foreground ${
                        sort?.field === "name" ? "text-foreground" : ""
                      }`}
                    >
                      <span>Weapon</span>
                      {renderSortIcon("name")}
                    </button>
                  </th>
                  <th className="w-[15%] py-2.5 px-4 font-normal" aria-sort={getAriaSort("subClass")}>
                    <button
                      type="button"
                      onClick={() => handleSortClick("subClass")}
                      className={`group inline-flex items-center gap-1.5 uppercase tracking-wider cursor-pointer transition-colors hover:text-foreground ${
                        sort?.field === "subClass" ? "text-foreground" : ""
                      }`}
                    >
                      <span>Class</span>
                      {renderSortIcon("subClass")}
                    </button>
                  </th>
                  <th className="w-[15%] py-2.5 px-4 font-normal" aria-sort={getAriaSort("score")}>
                    <button
                      type="button"
                      onClick={() => handleSortClick("score")}
                      className={`group inline-flex items-center gap-1.5 uppercase tracking-wider cursor-pointer transition-colors hover:text-foreground ${
                        sort?.field === "score" ? "text-foreground" : ""
                      }`}
                    >
                      <span>Score</span>
                      {renderSortIcon("score")}
                    </button>
                  </th>
                  <th className="w-[30%] py-2.5 px-4 font-normal text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((weapon) => {
                  const iconSrc = weaponIcons[weapon.slug];
                  const highestRarity = weapon.rarities[weapon.rarities.length - 1];
                  const score = scores[weapon.slug];

                  return (
                    <tr
                      key={weapon.id}
                      className="border-b border-border last:border-b-0"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-0">
                          {iconSrc ? (
                            <GameAssetImage
                              src={iconSrc}
                              alt={`${weapon.name} schematic`}
                              size={44}
                              glowRarity={highestRarity}
                            />
                          ) : null}
                          <div className="min-w-0">
                            <Link
                              href={`/weapons/${weapon.slug}`}
                              className="font-bold text-foreground hover:underline cursor-pointer truncate block"
                            >
                              {weapon.name}
                            </Link>
                            <div className="text-xs text-muted truncate">{weapon.set}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 capitalize text-foreground">
                        {SUBCLASS_LABELS[weapon.subClass]}
                      </td>
                      <td className="py-3 px-4 tabular-nums text-foreground">
                        {score ? score.overallScore.toFixed(2) : "—"}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            href={`/weapons/${weapon.slug}`}
                            variant="secondary"
                            size="sm"
                            icon={<FileText className="w-3.5 h-3.5 text-muted" aria-hidden="true" />}
                            iconSide="left"
                          >
                            View Schematic
                          </Button>
                          <Button
                            href={`/calculator?weapon=${weapon.slug}`}
                            variant="primary"
                            size="sm"
                            icon={<ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />}
                            iconSide="right"
                          >
                            Open in Calculator
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-xs text-muted">
            <span className="tabular-nums">
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–
              {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
            </span>
            <div className="inline-flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                icon={<ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />}
                iconSide="left"
              >
                Prev
              </Button>
              <span className="tabular-nums px-1 text-foreground">
                {currentPage} / {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                icon={<ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />}
                iconSide="right"
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
