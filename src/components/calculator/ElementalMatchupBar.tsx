"use client";

import { ElementIcon } from "@/components/stw/ElementIcon";
import { ToggleGroup } from "@/components/ui/ToggleGroup";
import type { CalculationResult, HuskElement } from "@/lib/stw";

interface ElementalMatchupBarProps {
  result: CalculationResult;
  targetElement: HuskElement;
  targetIsMistMonster: boolean;
  onChangeTargetElement: (el: HuskElement) => void;
  onChangeMistMonster: (isMist: boolean) => void;
  onHoverTargetElement?: (el: HuskElement | null) => void;
}

export function ElementalMatchupBar({
  result,
  targetElement,
  targetIsMistMonster,
  onChangeTargetElement,
  onChangeMistMonster,
  onHoverTargetElement,
}: ElementalMatchupBarProps) {
  return (
    <section className="p-4 border border-border rounded-sm bg-surface space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-header font-bold text-sm text-foreground">
          Target Husk &amp; Elemental Matchup
        </span>
        <ToggleGroup<"no" | "yes">
          value={targetIsMistMonster ? "yes" : "no"}
          onChange={(v) => onChangeMistMonster(v === "yes")}
          options={[
            { value: "no", label: "Regular Husk" },
            { value: "yes", label: "Mist Monster" },
          ]}
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {result.elementalMatrix.map((row) => {
          const active = row.targetElement === targetElement;
          const pct = Math.round(row.multiplier * 100);
          const toneClass =
            pct === 100
              ? "text-positive"
              : pct <= 50
              ? "text-negative"
              : "text-foreground";

          return (
            <button
              key={row.targetElement}
              type="button"
              onClick={() => {
                onChangeTargetElement(row.targetElement);
                onHoverTargetElement?.(null);
              }}
              onMouseEnter={() => onHoverTargetElement?.(row.targetElement)}
              onMouseLeave={() => onHoverTargetElement?.(null)}
              className={`p-2.5 rounded-sm border text-left transition-all cursor-pointer active:scale-[0.98] ${
                active
                  ? "bg-surface border-primary ring-1 ring-primary"
                  : "bg-surface-muted border-border hover:border-muted"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <div className="inline-flex items-center gap-1.5">
                  <ElementIcon element={row.targetElement} className="w-3.5 h-3.5" />
                  <span className="text-xs font-bold capitalize text-foreground">
                    {row.targetElement}
                  </span>
                </div>
                <span className={`text-xs font-mono tabular-nums font-extrabold ${toneClass}`}>
                  {pct}%
                </span>
              </div>
              <div className="text-[11px] font-mono tabular-nums text-muted mt-1">
                {Math.round(row.sustainedDps).toLocaleString("en-US")} DPS
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
