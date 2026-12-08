import { ElementalMatchupBar } from "@/components/calculator/ElementalMatchupBar";
import { TelemetryHeroCard } from "@/components/calculator/TelemetryHeroCard";
import { CollapsibleSection } from "@/components/ui/CollapsibleSection";
import type {
  CalculationInput,
  CalculationResult,
  HuskElement,
  WeaponSchematic,
} from "@/lib/stw";

interface DamageResultsPanelProps {
  weapon: WeaponSchematic;
  input: CalculationInput;
  result: CalculationResult;
  previewResult: CalculationResult | null;
  onChangeTargetElement: (el: HuskElement) => void;
  onChangeMistMonster: (isMist: boolean) => void;
  onHoverTargetElement: (el: HuskElement | null) => void;
}

function fmt(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

export function DamageResultsPanel({
  weapon,
  input,
  result,
  previewResult,
  onChangeTargetElement,
  onChangeMistMonster,
  onHoverTargetElement,
}: DamageResultsPanelProps) {
  const { subsequentHits, affliction } = result;

  return (
    <div className="space-y-4 lg:sticky lg:top-6">
      <TelemetryHeroCard result={result} previewResult={previewResult} />

      <ElementalMatchupBar
        result={result}
        targetElement={input.targetElement}
        targetIsMistMonster={input.targetIsMistMonster}
        onChangeTargetElement={onChangeTargetElement}
        onChangeMistMonster={onChangeMistMonster}
        onHoverTargetElement={onHoverTargetElement}
      />

      <CollapsibleSection
        title="Single-Shot Breakdown (Hit #2+)"
        summary={`Body ${fmt(subsequentHits.bodyShot)} · Crit ${fmt(subsequentHits.critBodyShot)}`}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 font-mono tabular-nums">
          <div>
            <div className="text-xs font-sans text-muted">Body Shot</div>
            <div className="text-base font-bold text-foreground">
              {fmt(subsequentHits.bodyShot)}
            </div>
          </div>
          <div>
            <div className="text-xs font-sans text-muted">Crit Body Shot</div>
            <div className="text-base font-bold text-foreground">
              {fmt(subsequentHits.critBodyShot)}
            </div>
          </div>
          <div>
            <div className="text-xs font-sans text-muted">Headshot</div>
            <div className="text-base font-bold text-foreground">
              {subsequentHits.headshot !== null ? fmt(subsequentHits.headshot) : "N/A"}
            </div>
          </div>
          <div>
            <div className="text-xs font-sans text-muted">Crit Headshot</div>
            <div className="text-base font-bold text-foreground">
              {subsequentHits.critHeadshot !== null
                ? fmt(subsequentHits.critHeadshot)
                : "N/A"}
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {affliction.active ? (
        <CollapsibleSection
          title="Affliction DoT Math (6s Duration)"
          summary={`${fmt(affliction.averageTickDamage)}/s avg · ${fmt(affliction.totalSixSecondDamage)} total`}
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 font-mono tabular-nums">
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
        </CollapsibleSection>
      ) : null}

      <CollapsibleSection
        title="Tier 5 Crafting Cost"
        summary={`${weapon.craftingCostTier5.length} materials`}
      >
        <div className="divide-y divide-border">
          {weapon.craftingCostTier5.map((mat) => (
            <div
              key={mat.name}
              className="px-4 py-2 flex items-center justify-between text-xs"
            >
              <span className="text-foreground">{mat.name}</span>
              <span className="font-mono tabular-nums font-bold text-foreground">
                {mat.amount}
              </span>
            </div>
          ))}
        </div>
      </CollapsibleSection>
    </div>
  );
}
