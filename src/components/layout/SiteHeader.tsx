"use client";

import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useCombatSettings } from "@/components/settings/SettingsContext";
import { SettingsDrawer } from "@/components/settings/SettingsDrawer";
import { Button } from "@/components/ui/Button";

export function SiteHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { isDefault } = useCombatSettings();

  return (
    <>
      <header className="border-b border-border bg-surface">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="font-header font-normal text-base tracking-tight text-foreground cursor-pointer hover:opacity-80 transition-opacity"
          >
            STW DMG Calculator
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/weapons"
              className="px-3 py-1.5 text-sm font-normal text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
            >
              Weapons
            </Link>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setDrawerOpen(true)}
              icon={<SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />}
              iconSide="left"
            >
              {isDefault ? "F.O.R.T. & Combat" : "F.O.R.T. (Custom)"}
            </Button>
          </nav>
        </div>
      </header>

      <SettingsDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
