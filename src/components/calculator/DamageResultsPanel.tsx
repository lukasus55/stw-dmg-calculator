import { Badge } from "@/components/ui/Badge";
import type { CalculationResult } from "@/lib/stw";

interface DamageResultsPanelProps {
  result: CalculationResult;
}

function fmt(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

export function DamageResultsPanel({ result }: DamageResultsPanelProps) {
  const { firstHit, subsequentHits, hasConditionalCombo, affliction } = result;

  return (
    <div className="space-y-6">
      {/* Summary Header Stats */}
      <section className="p-4 border border-border rounded-sm bg-surface space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
          <h2 className="font-header font-bold text-base text-foreground">
            Calculated Output
          </h2>
          <div className="flex items-center gap-2">
            <Badge tone="neutral">PL {result.effectivePowerLevel}</Badge>
            <Badge tone={result.weaponElement}>{result.weaponElement}</Badge>
            <Badge tone="neutral">
              {Math.round(result.elementalMultiplier * 100)}% vs Target
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="p-3 bg-surface-muted rounded-sm">
            <div className="text-xs text-muted">Crit Chance (CR {result.totalCritRating})</div>
            <div className="text-lg font-bold font-mono tabular-nums text-foreground">
              {(result.totalCritChance * 100).toFixed(1)}%
            </div>
          </div>
          <div className="p-3 bg-surface-muted rounded-sm">
            <div className="text-xs text-muted">Crit Damage</div>
            <div className="text-lg font-bold font-mono tabular-nums text-foreground">
              +{Math.round(result.totalCritDamage * 100)}%
            </div>
          </div>
          <div className="p-3 bg-surface-muted rounded-sm">
            <div className="text-xs text-muted">Fire / Attack Rate</div>
            <div className="text-lg font-bold font-mono tabular-nums text-foreground">
              {result.effectiveFireRate.toFixed(2)}/s
            </div>
          </div>
          <div className="p-3 bg-surface-muted rounded-sm">
            <div className="text-xs text-muted">Magazine / Reload</div>
            <div className="text-sm font-bold font-mono tabular-nums text-foreground mt-1">
              {result.effectiveMagazineSize !== null && result.effectiveReloadTime !== null
                ? `${result.effectiveMagazineSize} / ${result.effectiveReloadTime.toFixed(2)}s`
                : "Melee (No Reload)"}
            </div>
          </div>
          <div className="p-3 bg-surface-muted rounded-sm">
            <div className="text-xs text-muted">Durability</div>
            <div className="text-lg font-bold font-mono tabular-nums text-foreground">
              {result.effectiveDurability}
            </div>
          </div>
          <div className="p-3 bg-surface-muted rounded-sm">
            <div className="text-xs text-muted">Sustained DPS (Hit #2+)</div>
            <div className="text-lg font-bold font-mono tabular-nums text-foreground">
              {fmt(subsequentHits.sustainedDps)}
            </div>
          </div>
        </div>
      </section>

      {/* Hit #1 vs Hit #2+ Table */}
      <section className="border border-border rounded-sm bg-surface overflow-hidden">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2">
          <h2 className="font-header font-bold text-base text-foreground">
            Hit #1 vs. Subsequent Hits (Hit #2+)
          </h2>
          {hasConditionalCombo ? (
            <Badge tone="legendary">Conditional Combo Active</Badge>
          ) : (
            <Badge tone="neutral">No Conditional Delta</Badge>
          )}
        </div>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted text-xs text-muted uppercase">
              <th className="py-2 px-4 font-bold">Metric</th>
              <th className="py-2 px-4 font-bold text-right">Hit #1</th>
              <th className="py-2 px-4 font-bold text-right">Hit #2+</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border font-mono tabular-nums">
            {[
              { label: "Body Shot", a: fmt(firstHit.bodyShot), b: fmt(subsequentHits.bodyShot) },
              {
                label: "Crit Body Shot",
                a: fmt(firstHit.critBodyShot),
                b: fmt(subsequentHits.critBodyShot),
              },
              {
                label: "Headshot",
                a: firstHit.headshot !== null ? fmt(firstHit.headshot) : "N/A",
                b: subsequentHits.headshot !== null ? fmt(subsequentHits.headshot) : "N/A",
              },
              {
                label: "Crit Headshot",
                a: firstHit.critHeadshot !== null ? fmt(firstHit.critHeadshot) : "N/A",
                b: subsequentHits.critHeadshot !== null ? fmt(subsequentHits.critHeadshot) : "N/A",
              },
              {
                label: "Average Hit",
                a: fmt(firstHit.averageHit),
                b: fmt(subsequentHits.averageHit),
              },
              {
                label: "Burst DPS",
                a: fmt(firstHit.burstDps),
                b: fmt(subsequentHits.burstDps),
              },
              {
                label: "Sustained DPS",
                a: fmt(firstHit.sustainedDps),
                b: fmt(subsequentHits.sustainedDps),
              },
            ].map((row) => (
              <tr key={row.label}>
                <td className="py-2 px-4 font-sans font-bold text-foreground">
                  {row.label}
                </td>
                <td className="py-2 px-4 text-right text-muted">{row.a}</td>
                <td className="py-2 px-4 text-right font-bold text-foreground">
                  {row.b}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Affliction DoT Breakdown */}
      {affliction.active ? (
        <section className="p-4 border border-border rounded-sm bg-surface space-y-3">
          <h2 className="font-header font-bold text-base text-foreground border-b border-border pb-2">
            Affliction DoT (6s Duration, 1 Tick/sec)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
            <div>
              <div className="text-xs font-sans text-muted">Normal Tick</div>
              <div className="text-base font-bold text-foreground">
                {fmt(affliction.tickDamage)}
              </div>
            </div>
            <div>
              <div className="text-xs font-sans text-muted">Crit Tick</div>
              <div className="text-base font-bold text-foreground">
                {fmt(affliction.critTickDamage)}
              </div>
            </div>
            <div>
              <div className="text-xs font-sans text-muted">Avg Tick / DPS</div>
              <div className="text-base font-bold text-foreground">
                {fmt(affliction.averageTickDamage)}/s
              </div>
            </div>
            <div>
              <div className="text-xs font-sans text-muted">Total 6s DoT</div>
              <div className="text-base font-bold text-foreground">
                {fmt(affliction.totalSixSecondDamage)}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Elemental Effectiveness Matrix */}
      <section className="border border-border rounded-sm bg-surface overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <h2 className="font-header font-bold text-base text-foreground">
            Elemental Effectiveness (Current Build)
          </h2>
        </div>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted text-xs text-muted uppercase">
              <th className="py-2 px-4 font-bold">Target Husk</th>
              <th className="py-2 px-4 font-bold text-right">Multiplier</th>
              <th className="py-2 px-4 font-bold text-right">Avg Hit (Hit #2+)</th>
              <th className="py-2 px-4 font-bold text-right">Sustained DPS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border font-mono tabular-nums">
            {result.elementalMatrix.map((row) => (
              <tr key={row.targetElement}>
                <td className="py-2 px-4 font-sans">
                  <Badge tone={row.targetElement}>{row.targetElement}</Badge>
                </td>
                <td className="py-2 px-4 text-right text-foreground">
                  {Math.round(row.multiplier * 100)}%
                </td>
                <td className="py-2 px-4 text-right text-foreground">
                  {fmt(row.averageHit)}
                </td>
                <td className="py-2 px-4 text-right font-bold text-foreground">
                  {fmt(row.sustainedDps)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
