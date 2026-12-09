"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { ElementMixMode } from "@/lib/stw";

export interface CombatSettings {
  offense: number;
  tech: number;
  heroAbilityDamage: number;
  headshotRate: number;
  elementMix: ElementMixMode;
  mistMonsterShare: number;
}

export const DEFAULT_COMBAT_SETTINGS: CombatSettings = {
  offense: 3000,
  tech: 3000,
  heroAbilityDamage: 100,
  headshotRate: 0.25,
  elementMix: "default_mix",
  mistMonsterShare: 0.05,
};

interface SettingsContextValue {
  settings: CombatSettings;
  isDefault: boolean;
  updateSettings: (patch: Partial<CombatSettings>) => void;
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<CombatSettings>(DEFAULT_COMBAT_SETTINGS);

  const isDefault =
    settings.offense === DEFAULT_COMBAT_SETTINGS.offense &&
    settings.tech === DEFAULT_COMBAT_SETTINGS.tech &&
    settings.heroAbilityDamage === DEFAULT_COMBAT_SETTINGS.heroAbilityDamage &&
    settings.headshotRate === DEFAULT_COMBAT_SETTINGS.headshotRate &&
    settings.elementMix === DEFAULT_COMBAT_SETTINGS.elementMix &&
    settings.mistMonsterShare === DEFAULT_COMBAT_SETTINGS.mistMonsterShare;

  const updateSettings = (patch: Partial<CombatSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_COMBAT_SETTINGS);
  };

  return (
    <SettingsContext.Provider value={{ settings, isDefault, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useCombatSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useCombatSettings must be used inside SettingsProvider");
  }
  return ctx;
}
