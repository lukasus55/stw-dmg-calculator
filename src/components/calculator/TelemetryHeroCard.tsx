"use client";

import { useState } from "react";
import { DeltaBadge } from "@/components/calculator/DeltaBadge";
import { ElementIcon } from "@/components/stw/ElementIcon";
import { Badge } from "@/components/ui/Badge";
import { Toggletip } from "@/components/ui/Toggletip";
import { ToggleGroup } from "@/components/ui/ToggleGroup";
import type { CalculationResult } from "@/lib/stw";

interface TelemetryHeroCardProps {
  result: CalculationResult;
  previewResult: CalculationResult | null;
}

function fmt(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

export function TelemetryHeroCard({
  result,
  previewResult,
}: TelemetryHeroCardProps) {
  const [hitPhase, setHitPhase] = useState<"subsequent" | "first">("subsequent");
  const active =
    result.hasConditionalCombo && hitPhase === "first"
      ? result.firstHit
      : result.subsequentHits;

  const previewActive = previewResult
    ? result.hasConditionalCombo && hitPhase === "first"
      ? previewResult.firstHit
      : previewResult.subsequentHits
    : null;

  const comp = result.composition;
  const compTotal = Math.max(1, active.averageHit);
  const basePct = (comp.basePerHit / compTotal) * 100;
  const perksPct = (comp.perksPerHit / compTotal) * 100;
  const critPct = (comp.critPerHit / compTotal) * 100;
  const hsPct = (comp.headshotPerHit / compTotal) * 100;

  return (
    <section className="p-5 border border-border rounded-sm bg-surface space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <ElementIcon element={result.weaponElement} className="w-5 h-5" />
          <h2 className="font-header font-extrabold text-base text-foreground">
            Live Damage Telemetry
          </h2>
          {previewResult ? (
            <Badge tone="rare">Previewing Hover</Badge>
          ) : null}
        </div>
        <div className="flex items-center gap-1.5">
          <Badge tone={result.weaponElement}>{result.weaponElement}</Badge>
          <Badge tone="neutral">
            {Math.round(result.elementalMultiplier * 100)}% vs Target
          </Badge>
        </div>
      </div>

      {/* Inline Hit #1 vs Hit #2+ Toggle (only when combo exists) */}
      {result.hasConditionalCombo ? (
        <div className="flex flex-wrap items-center justify-between gap-3 p-2.5 bg-surface-muted border border-border rounded-sm">
          <div className="text-xs text-foreground">
            <span className="font-bold">Hit #2+ Combo: </span>
            <span className="font-mono tabular-nums text-muted">
              {fmt(result.firstHit.averageHit)} →{" "}
              <span className="font-bold text-foreground">
                {fmt(result.subsequentHits.averageHit)}
              </span>{" "}
              (+
              {Math.round(
                ((result.subsequentHits.averageHit - result.firstHit.averageHit) /
                  Math.max(1, result.firstHit.averageHit)) *
                  100
              )}
              %)
            </span>
          </div>
          <ToggleGroup<"subsequent" | "first">
            value={hitPhase}
            onChange={setHitPhase}
            options={[
              { value: "subsequent", label: "Hit #2+" },
              { value: "first", label: "Hit #1" },
            ]}
          />
        </div>
      ) : null}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 bg-surface-muted rounded-sm">
          <div className="text-[11px] font-bold text-muted">Sustained DPS</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-foreground mt-0.5">
            {fmt(active.sustainedDps)}
          </div>
          <DeltaBadge current={active.sustainedDps} preview={previewActive?.sustainedDps} />
        </div>

        <div className="p-3 bg-surface-muted rounded-sm">
          <div className="text-[11px] font-bold text-muted">Burst DPS</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-foreground mt-0.5">
            {fmt(active.burstDps)}
          </div>
          <DeltaBadge current={active.burstDps} preview={previewActive?.burstDps} />
        </div>

        <div className="p-3 bg-surface-muted rounded-sm">
          <div className="text-[11px] font-bold text-muted">Average Hit</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-foreground mt-0.5">
            {fmt(active.averageHit)}
          </div>
          <DeltaBadge current={active.averageHit} preview={previewActive?.averageHit} />
        </div>

        <div className="p-3 bg-surface-muted rounded-sm">
          <div className="flex items-center gap-1 text-[11px] font-bold text-muted">
            <span>Crit Chance / DMG</span>
            <Toggletip
              label="Crit Rating formula"
              content="Crit Rating converts to Crit Chance with diminishing returns: (75 * CR) / (50 + CR), added to the weapon's base Crit Chance."
            />
          </div>
          <div className="text-base font-bold font-mono tabular-nums text-foreground mt-1.5">
            {(result.totalCritChance * 100).toFixed(1)}% / +
            {Math.round(result.totalCritDamage * 100)}%
          </div>
          <DeltaBadge
            current={result.totalCritChance * 100}
            preview={previewResult ? previewResult.totalCritChance * 100 : null}
            suffix="%"
            decimals={1}
          />
        </div>
      </div>

      {/* Damage Composition Stacked Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold text-muted">Average Hit Composition</span>
          {result.affliction.active ? (
            <span className="font-mono tabular-nums font-bold text-foreground">
              +{fmt(result.affliction.dpsContribution)}/s Affliction DoT
            </span>
          ) : null}
        </div>
        <div className="h-2.5 w-full rounded-sm overflow-hidden flex bg-surface-muted border border-border">
          <div
            style={{ width: `${Math.max(0, basePct)}%` }}
            className="bg-muted/70"
            title={`Base: ${basePct.toFixed(0)}%`}
          />
          <div
            style={{ width: `${Math.max(0, perksPct)}%` }}
            className="bg-element-energy"
            title={`Perks: ${perksPct.toFixed(0)}%`}
          />
          <div
            style={{ width: `${Math.max(0, critPct)}%` }}
            className="bg-rarity-legendary"
            title={`Crits: ${critPct.toFixed(0)}%`}
          />
          <div
            style={{ width: `${Math.max(0, hsPct)}%` }}
            className="bg-rarity-epic"
            title={`Headshots: ${hsPct.toFixed(0)}%`}
          />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted font-mono tabular-nums">
          <span>Base {basePct.toFixed(0)}%</span>
          <span>Perks {perksPct.toFixed(0)}%</span>
          <span>Crits {critPct.toFixed(0)}%</span>
          {hsPct > 0.5 ? <span>Headshots {hsPct.toFixed(0)}%</span> : null}
        </div>
      </div>

      {/* Weapon Handling Strip */}
      <div className="grid grid-cols-3 gap-3 pt-2 text-xs border-t border-border">
        <div>
          <span className="text-muted">Rate: </span>
          <span className="font-mono tabular-nums font-bold text-foreground">
            {result.effectiveFireRate.toFixed(2)}/s
          </span>{" "}
          <DeltaBadge
            current={result.effectiveFireRate}
            preview={previewResult?.effectiveFireRate}
            suffix="/s"
            decimals={2}
          />
        </div>
        <div>
          <span className="text-muted">Mag/Reload: </span>
          <span className="font-mono tabular-nums font-bold text-foreground">
            {result.effectiveMagazineSize !== null && result.effectiveReloadTime !== null
              ? `${result.effectiveMagazineSize} / ${result.effectiveReloadTime.toFixed(2)}s`
              : "Melee"}
          </span>
        </div>
        <div>
          <span className="text-muted">Durability: </span>
          <span className="font-mono tabular-nums font-bold text-foreground">
            {result.effectiveDurability}
          </span>{" "}
          <DeltaBadge
            current={result.effectiveDurability}
            preview={previewResult?.effectiveDurability}
          />
        </div>
      </div>
    </section>
  );
}
