import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Methodology & Formulas",
  description:
    "How STW DMG Calculator computes Weapon Score, 3-second engagement DPS, Crit Rating diminishing returns, Affliction DoT, and Elemental multipliers.",
};

export default function MethodologyPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-1 border-b border-border pb-5">
        <h1 className="font-header font-bold text-2xl sm:text-3xl text-foreground">
          Methodology &amp; STW Math
        </h1>
        <p className="text-sm text-muted max-w-2xl">
          How Weapon Score, God Roll optimization, and Fortnite: Save the World damage
          formulas are calculated under the hood.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="border border-border bg-surface p-5 space-y-3">
          <h2 className="font-header font-bold text-sm text-foreground">
            Weapon Score Formula (0–100)
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Every schematic is evaluated at its highest rarity, Level 50 (PL 130),
            Sunbeam Crystal (or Brightcore Ore if Crystal is unsupported), and
            standardized endgame F.O.R.T. stats (3,000 Offense / 3,000 Tech).
          </p>
          <div className="border-t border-border pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Single Target (Effective 3s DPS)</span>
              <span className="tabular-nums font-medium text-foreground">60%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">AoE / Crowd Clear</span>
              <span className="tabular-nums font-medium text-foreground">25%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Handling &amp; Utility</span>
              <span className="tabular-nums font-medium text-foreground">15%</span>
            </div>
          </div>
        </section>

        <section className="border border-border bg-surface p-5 space-y-3">
          <h2 className="font-header font-bold text-sm text-foreground">
            Effective 3s DPS &amp; Conditional Combos
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Conditional 5th perks (+45% Damage to Afflicted or Snared targets) do not
            apply to the first shot on a fresh enemy. Instead of splitting numbers into
            Hit #1 and Hit #2+, we blend them over a 3.0-second engagement window:
          </p>
          <p className="text-sm text-foreground tabular-nums">
            Shots = max(1, FireRate × 3.0s) · Hit #1 weight = 1 / Shots · Hit #2+ weight = 1 − (1 / Shots)
          </p>
          <p className="text-sm text-muted leading-relaxed">
            Fast-firing weapons realize nearly the full +45% bonus, while slow single-shot
            weapons realize a proportionally smaller share.
          </p>
        </section>

        <section className="border border-border bg-surface p-5 space-y-3">
          <h2 className="font-header font-bold text-sm text-foreground">
            6th Perk &amp; AoE Modeling
          </h2>
          <div className="divide-y divide-border text-sm">
            <div className="py-2 first:pt-0">
              <span className="font-medium text-foreground">Affliction: </span>
              <span className="text-muted">
                Adds 1 tick/sec DoT (scaled by Tech, Offense, and HAD, crit-capable) and
                activates +45% vs. Afflicted on Hit #2+.
              </span>
            </div>
            <div className="py-2">
              <span className="font-medium text-foreground">Snare: </span>
              <span className="text-muted">
                Activates +45% vs. Snared on Hit #2+ and grants a +10% Handling utility bonus.
              </span>
            </div>
            <div className="py-2">
              <span className="font-medium text-foreground">Standing Still: </span>
              <span className="text-muted">
                Modeled at a realistic 55% combat uptime (+30.25% effective additive damage).
              </span>
            </div>
            <div className="py-2 pb-0">
              <span className="font-medium text-foreground">Chain Lightning &amp; Explosions: </span>
              <span className="text-muted">
                Evaluated against standardized multi-target clusters (2.5 targets for Chain
                Lightning, 2.0 nearby targets for Headshot/Crit explosions).
              </span>
            </div>
          </div>
        </section>

        <section className="border border-border bg-surface p-5 space-y-3">
          <h2 className="font-header font-bold text-sm text-foreground">
            Core STW Combat Mechanics
          </h2>
          <div className="divide-y divide-border text-sm">
            <div className="py-2 first:pt-0">
              <span className="font-medium text-foreground">Crit Rating Diminishing Returns: </span>
              <span className="text-muted tabular-nums">
                Added Crit Chance = (75 × CR) / (50 + CR)%.
              </span>
            </div>
            <div className="py-2">
              <span className="font-medium text-foreground">Additive Crit + Headshot: </span>
              <span className="text-muted">
                On Critical Headshots, Crit Damage and Headshot Bonus add together rather
                than multiplying.
              </span>
            </div>
            <div className="py-2">
              <span className="font-medium text-foreground">Crystal vs. Ore (Tier 4+): </span>
              <span className="text-muted">
                Crystal grants +20% damage per shot at the cost of −10% fire rate and −20%
                durability.
              </span>
            </div>
            <div className="py-2 pb-0">
              <span className="font-medium text-foreground">Elemental Matrix: </span>
              <span className="text-muted">
                Counter element = 100%, Energy = 75%, Same element = 67%, Physical vs.
                elemental = 50%, Weak element = 25%.
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
