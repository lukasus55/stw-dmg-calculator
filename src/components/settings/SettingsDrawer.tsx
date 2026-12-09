"use client";

import { HelpCircle, RotateCcw, X } from "lucide-react";
import { useEffect } from "react";
import { useCombatSettings } from "@/components/settings/SettingsContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { ToggleGroup } from "@/components/ui/ToggleGroup";
import { Tooltip } from "@/components/ui/Tooltip";
import type { ElementMixMode } from "@/lib/stw";

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsDrawer({ open, onClose }: SettingsDrawerProps) {
  const { settings, isDefault, updateSettings, resetSettings } = useCombatSettings();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/60"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="F.O.R.T. and Combat Settings"
        className="relative z-10 w-full max-w-md h-full bg-surface border-l border-border flex flex-col justify-between overflow-y-auto"
      >
        <div className="p-5 space-y-6">
          <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
            <div className="space-y-1">
              <h2 className="font-header font-bold text-base text-foreground">
                F.O.R.T. &amp; Combat Settings
              </h2>
              <p className="text-xs text-muted">
                Customize player stats and target assumptions for damage and Weapon Score.
              </p>
            </div>
            <Button
              variant="cancel"
              size="sm"
              onClick={onClose}
              aria-label="Close settings"
              icon={<X className="w-3.5 h-3.5" aria-hidden="true" />}
            />
          </div>

          {/* F.O.R.T. Stats */}
          <section className="space-y-3">
            <h3 className="font-header font-bold text-sm text-foreground">
              F.O.R.T. Stats
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <Input
                id="fort-offense"
                label="Offense"
                type="number"
                min={0}
                max={10000}
                value={settings.offense}
                onChange={(e) =>
                  updateSettings({ offense: Math.max(0, Number(e.target.value) || 0) })
                }
              />
              <Input
                id="fort-tech"
                label="Tech"
                type="number"
                min={0}
                max={10000}
                value={settings.tech}
                onChange={(e) =>
                  updateSettings({ tech: Math.max(0, Number(e.target.value) || 0) })
                }
              />
              <Input
                id="fort-had"
                label={
                  <span className="inline-flex items-center gap-1">
                    <span>HAD %</span>
                    <Tooltip content="Hero Ability Damage (%): scales 6th-perk damage effects such as Affliction DoT.">
                      <HelpCircle className="w-3 h-3 text-muted hover:text-foreground" aria-hidden="true" />
                    </Tooltip>
                  </span>
                }
                type="number"
                min={100}
                max={5000}
                value={settings.heroAbilityDamage}
                onChange={(e) =>
                  updateSettings({
                    heroAbilityDamage: Math.max(100, Number(e.target.value) || 100),
                  })
                }
              />
            </div>
          </section>

          {/* Combat Assumptions */}
          <section className="space-y-4 border-t border-border pt-5">
            <h3 className="font-header font-bold text-sm text-foreground">
              Combat Assumptions
            </h3>

            <RangeSlider
              id="assumed-headshot-rate"
              label="Assumed Headshot Rate"
              value={Math.round(settings.headshotRate * 100)}
              min={0}
              max={100}
              unit="%"
              presets={[0, 25, 50, 75, 100]}
              onChange={(pct) => updateSettings({ headshotRate: pct / 100 })}
            />

            <ToggleGroup<ElementMixMode>
              label="Target Husk Element Mix"
              value={settings.elementMix}
              onChange={(elementMix) => updateSettings({ elementMix })}
              options={[
                { value: "default_mix", label: "80/20 Mix" },
                { value: "physical", label: "Physical" },
                { value: "fire", label: "Fire" },
                { value: "water", label: "Water" },
                { value: "nature", label: "Nature" },
                { value: "elemental_even", label: "100% Elem" },
              ]}
            />

            <RangeSlider
              id="mist-monster-share"
              label="Mist Monster / Boss Share"
              value={Math.round(settings.mistMonsterShare * 100)}
              min={0}
              max={100}
              unit="%"
              presets={[0, 5, 25, 50, 100]}
              onChange={(pct) => updateSettings({ mistMonsterShare: pct / 100 })}
            />
          </section>

          {/* Hero Loadout WIP */}
          <section className="space-y-1.5 border-t border-border pt-5">
            <h3 className="font-header font-bold text-sm text-foreground">
              Hero Loadout
            </h3>
            <p className="text-sm text-muted">
              WIP - Commander and Support team perks affecting weapon stats will be added here.
            </p>
          </section>
        </div>

        <div className="p-5 border-t border-border bg-surface-muted flex items-center justify-between gap-3">
          <Button
            variant="secondary"
            size="sm"
            disabled={isDefault}
            onClick={resetSettings}
            icon={<RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />}
            iconSide="left"
          >
            Reset to Defaults
          </Button>
          <Button variant="cancel" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </aside>
    </div>
  );
}
