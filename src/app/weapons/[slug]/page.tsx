import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ElementIcon } from "@/components/stw/ElementIcon";
import { StarRating } from "@/components/stw/StarRating";
import { Badge } from "@/components/ui/Badge";
import { WeaponCategoryIcon } from "@/components/weapons/WeaponCategoryIcon";
import { getWeaponBySlug, PERK_LABELS, WEAPONS } from "@/lib/stw";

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
    title: `${weapon.name} — Schematic Stats & Perks`,
    description: weapon.description,
  };
}

export default async function WeaponDetailPage({
  params,
}: PageProps<"/weapons/[slug]">) {
  const { slug } = await params;
  const weapon = getWeaponBySlug(slug);
  if (!weapon) {
    notFound();
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-border pb-6">
        <div className="flex items-start gap-4">
          <div className="p-3 border border-border rounded-sm bg-surface">
            <WeaponCategoryIcon subClass={weapon.subClass} className="w-7 h-7 text-foreground" />
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-header font-extrabold text-2xl sm:text-3xl text-foreground">
                {weapon.name}
              </h1>
              <StarRating level={50} />
              <Badge tone="neutral">{weapon.dataStatus}</Badge>
              {weapon.lockedElement ? (
                <Badge tone={weapon.lockedElement} className="gap-1">
                  <ElementIcon element={weapon.lockedElement} className="w-3 h-3" />
                  <span>Locked: {weapon.lockedElement}</span>
                </Badge>
              ) : null}
            </div>
            <p className="text-sm text-muted max-w-2xl">{weapon.description}</p>
          </div>
        </div>

        <Link
          href={`/calculator?weapon=${weapon.slug}`}
          className="inline-flex items-center justify-center px-4 py-2 text-sm font-bold bg-primary text-primary-foreground border border-primary rounded-sm hover:opacity-90 transition-opacity cursor-pointer shrink-0"
        >
          Configure in Calculator
        </Link>
      </div>

      {/* Base Stats */}
      <section className="space-y-3">
        <h2 className="font-header font-bold text-lg text-foreground">
          Base Statistics (Level 1)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Base Damage", value: weapon.baseStats.baseDamage },
            {
              label: "Crit Chance / DMG",
              value: `${Math.round(weapon.baseStats.baseCritChance * 100)}% / +${Math.round(weapon.baseStats.baseCritDamage * 100)}%`,
            },
            { label: "Fire / Attack Rate", value: `${weapon.baseStats.fireRate}/s` },
            {
              label: "Headshot Mult",
              value: weapon.baseStats.headshotMultiplier
                ? `${weapon.baseStats.headshotMultiplier}x`
                : "N/A",
            },
            {
              label: "Magazine Size",
              value: weapon.baseStats.magazineSize ?? "N/A",
            },
            {
              label: "Reload Time",
              value: weapon.baseStats.reloadTime
                ? `${weapon.baseStats.reloadTime}s`
                : "N/A",
            },
            { label: "Base Impact", value: weapon.baseStats.baseImpact },
            { label: "Base Durability", value: weapon.baseStats.baseDurability },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-3 border border-border rounded-sm bg-surface"
            >
              <div className="text-xs text-muted">{stat.label}</div>
              <div className="text-base font-bold font-mono tabular-nums text-foreground mt-0.5">
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Valid Perk Pools */}
      <section className="space-y-3">
        <h2 className="font-header font-bold text-lg text-foreground">
          Valid Perk Pools (Slots 1–5 &amp; 6th Perk)
        </h2>
        <div className="border border-border rounded-sm bg-surface divide-y divide-border">
          {weapon.perkPools.map((pool, idx) => (
            <div key={idx} className="p-3.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
              <div className="w-24 text-xs font-bold text-muted shrink-0">
                Slot {idx + 1}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {pool.map((perk) => (
                  <Badge key={perk} tone="neutral">
                    {PERK_LABELS[perk]}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
          <div className="p-3.5 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-6">
            <div className="w-24 text-xs font-bold text-muted shrink-0">
              6th Perk
            </div>
            <div className="space-y-1.5">
              {weapon.sixthPerks.map((sp) => (
                <div key={sp.type} className="text-sm">
                  <span className="font-bold text-foreground">{sp.label}: </span>
                  <span className="text-muted">{sp.description}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tier 5 Crafting Cost */}
      <section className="space-y-3">
        <h2 className="font-header font-bold text-lg text-foreground">
          Tier 5 Crafting Cost
        </h2>
        <div className="border border-border rounded-sm bg-surface divide-y divide-border">
          {weapon.craftingCostTier5.map((mat) => (
            <div
              key={mat.name}
              className="px-4 py-2.5 flex items-center justify-between text-sm"
            >
              <span className="text-foreground">{mat.name}</span>
              <span className="font-mono tabular-nums font-bold text-foreground">
                {mat.amount}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
