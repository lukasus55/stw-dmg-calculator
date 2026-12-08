"use client";

import { PerkIcon } from "@/components/stw/PerkIcon";
import { RichPopoverSelect } from "@/components/ui/RichPopoverSelect";
import {
  PERK_LABELS,
  PERK_VALUES,
  type PerkRarity,
  type PerkStatType,
  type SelectedPerk,
} from "@/lib/stw";

interface PerkWorkbenchRowProps {
  slotIndex: number;
  pool: PerkStatType[];
  perk: SelectedPerk;
  locked: boolean;
  onChange: (next: SelectedPerk) => void;
  onHover?: (next: SelectedPerk | null) => void;
}

const RARITIES: PerkRarity[] = ["common", "uncommon", "rare", "epic", "legendary"];

const PIP_COLOR: Record<PerkRarity, string> = {
  common: "bg-rarity-common",
  uncommon: "bg-rarity-uncommon",
  rare: "bg-rarity-rare",
  epic: "bg-rarity-epic",
  legendary: "bg-rarity-legendary",
};

function formatPerkValue(type: PerkStatType, rarity: PerkRarity): string {
  const val = PERK_VALUES[type][rarity];
  if (type === "crit_rating") return `+${val} CR`;
  return `+${Math.round(val * 100)}%`;
}

export function PerkWorkbenchRow({
  slotIndex,
  pool,
  perk,
  locked,
  onChange,
  onHover,
}: PerkWorkbenchRowProps) {
  const activeIdx = RARITIES.indexOf(perk.rarity);
  const options = pool.map((type) => ({
    value: type,
    label: PERK_LABELS[type],
    media: <PerkIcon type={type} className="w-4 h-4 text-foreground" />,
    trailing: (
      <span className="text-[11px] font-mono tabular-nums font-bold text-muted">
        {formatPerkValue(type, perk.rarity)}
      </span>
    ),
  }));

  return (
    <div className={`flex items-center gap-2 ${locked ? "opacity-45" : ""}`}>
      <div className="flex-1 min-w-0">
        <RichPopoverSelect
          ariaLabel={`Perk Slot ${slotIndex + 1}`}
          value={perk.type}
          options={options}
          disabled={locked}
          panelClassName="w-72"
          triggerClassName="px-2.5 py-1.5"
          onChange={(type) => {
            onChange({ type, rarity: perk.rarity });
            onHover?.(null);
          }}
          onHoverOption={(hoveredType) =>
            onHover?.(hoveredType ? { type: hoveredType, rarity: perk.rarity } : null)
          }
          triggerContent={
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <PerkIcon type={perk.type} className="w-3.5 h-3.5 shrink-0" />
                <span className="text-xs font-bold text-foreground truncate">
                  {locked ? `Slot ${slotIndex + 1} (Locked)` : PERK_LABELS[perk.type]}
                </span>
              </div>
              {!locked ? (
                <span className="text-[11px] font-mono tabular-nums font-bold text-muted shrink-0">
                  {formatPerkValue(perk.type, perk.rarity)}
                </span>
              ) : null}
            </div>
          }
        />
      </div>

      {/* 5-Segment Perk-Up Rarity Pip Bar */}
      <div
        className="flex items-center gap-0.5 shrink-0"
        role="group"
        aria-label={`Slot ${slotIndex + 1} perk rarity`}
      >
        {RARITIES.map((r, idx) => {
          const filled = idx <= activeIdx;
          return (
            <button
              key={r}
              type="button"
              disabled={locked}
              title={`${r.charAt(0).toUpperCase()}${r.slice(1)} (${formatPerkValue(perk.type, r)})`}
              aria-label={`Set slot ${slotIndex + 1} to ${r}`}
              onClick={() => {
                onChange({ type: perk.type, rarity: r });
                onHover?.(null);
              }}
              onMouseEnter={() => !locked && onHover?.({ type: perk.type, rarity: r })}
              onMouseLeave={() => onHover?.(null)}
              className={`w-3.5 h-6 rounded-xs transition-all ${
                locked ? "cursor-not-allowed" : "cursor-pointer active:scale-[0.92]"
              } ${
                filled
                  ? `${PIP_COLOR[r]} opacity-100`
                  : "bg-border opacity-50 hover:opacity-90"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
