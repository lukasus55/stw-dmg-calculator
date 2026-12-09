"use client";

import Link from "next/link";
import { Tooltip } from "@/components/ui/Tooltip";

export type MethodologyTerm =
  | "weapon_score"
  | "effective_3s_dps"
  | "single_target"
  | "aoe_crowd"
  | "handling";

const TERM_COPY: Record<MethodologyTerm, { title: string; summary: string }> = {
  weapon_score: {
    title: "Weapon Score (0-100)",
    summary:
      "Weighted benchmark rating of the best perk roll: 85% Combat (Single Target or Single Target + AoE blend) and 15% Handling.",
  },
  effective_3s_dps: {
    title: "Effective 3s DPS",
    summary:
      "Sustained DPS averaged over a 3-second engagement window, blending Hit #1 (no conditional bonus) and Hit #2+ (with Affliction/Snare active) plus DoT.",
  },
  single_target: {
    title: "Single Target Score",
    summary:
      "Normalized 0–100 rating of Effective 3s DPS against the highest-DPS schematic in the database.",
  },
  aoe_crowd: {
    title: "AoE / Crowd Score",
    summary:
      "Normalized 0–100 rating of multi-target potential: Chain Lightning, Headshot/Crit Explosions, Launcher splash, and piercing projectiles.",
  },
  handling: {
    title: "Handling Score",
    summary:
      "Normalized 0–100 rating combining magazine uptime (firing vs. reload time), Impact stagger potential, and Snare utility.",
  },
};

export function TermTooltip({
  term,
  label,
}: {
  term: MethodologyTerm;
  label: string;
}) {
  const info = TERM_COPY[term];

  return (
    <Tooltip
      interactive
      content={
        <span className="block space-y-1.5">
          <span className="block font-medium text-foreground">{info.title}</span>
          <span className="block text-muted leading-relaxed">{info.summary}</span>
          <Link
            href="/methodology"
            className="inline-block text-foreground underline hover:opacity-80"
          >
            Read full methodology
          </Link>
        </span>
      }
    >
      <span className="border-b border-dotted border-muted/70">{label}</span>
    </Tooltip>
  );
}
