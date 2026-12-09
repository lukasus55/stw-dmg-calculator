import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Methodology & Formulas",
  description:
    "Step-by-step explanation of how STW DMG Calculator computes weapon damage, optimal perk rolls, 6th perks, and the 0-100 Weapon Score.",
};

export default function MethodologyPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-1 border-b border-border pb-5">
        <h1 className="font-header font-bold text-2xl sm:text-3xl text-foreground">
          How Weapon Damage and Score Are Calculated
        </h1>
        <p className="text-sm text-muted max-w-3xl">
          Every number in the database and calculator follows the same five-step pipeline
          using data extracted directly from the game files.
        </p>
      </div>

      <div className="space-y-5">
        {/* Step 1 */}
        <section className="border border-border bg-surface p-5 space-y-2.5">
          <h2 className="font-header font-bold text-sm text-foreground">
            1. Benchmark Setup
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            To compare weapons fairly without hero loadout bias, every schematic is tested
            under fixed endgame settings: selected rarity (defaulting to the highest
            available), selected Tier (defaulting to Level 50 / PL 130), Sunbeam Crystal
            if supported or Brightcore Ore otherwise, and 3,000 Offense / 3,000 Tech with
            100% Hero Ability Damage.
          </p>
          <p className="text-sm text-muted leading-relaxed">
            Weapons with a locked element use that element. All other weapons are scored
            against the default target mix: 80% Physical husks and 20% Elemental husks
            (split evenly across Fire, Water, and Nature), with 95% Regular Husks and
            5% Mist Monsters or Bosses. Ranged weapons with a headshot multiplier assume
            a 25% headshot rate; melee weapons and launchers use 0%. All of these can
            be customized in F.O.R.T. &amp; Combat Settings.
          </p>
        </section>

        {/* Step 2 */}
        <section className="border border-border bg-surface p-5 space-y-2.5">
          <h2 className="font-header font-bold text-sm text-foreground">
            2. Base Stats, Scaling, and Critical Math
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Level 1 base damage, impact, fire rate, magazine size, reload time, and crit
            stats come from RangedWeapons and MeleeWeapons tables. Shotguns multiply
            per-pellet damage by pellet count. Exact per-rarity base stats are used when
            a schematic changes stats or appearance across rarities (such as Breacher to
            Siegebreaker).
          </p>
          <div className="border-t border-border pt-3 space-y-1.5 text-sm text-muted">
            <div>
              <span className="text-foreground font-medium">Level scaling: </span>
              +5% damage and impact per level (1 + (Level - 1) × 0.05).
            </div>
            <div>
              <span className="text-foreground font-medium">Crystal evolution (Tier 4+): </span>
              +20% damage per shot, -10% fire rate, -20% durability.
            </div>
            <div>
              <span className="text-foreground font-medium">F.O.R.T. Offense: </span>
              Multiplies scaled damage by (1 + Offense / 100). At 3,000 Offense this is a 31x multiplier.
            </div>
            <div>
              <span className="text-foreground font-medium">Critical Rating: </span>
              Converted to added Crit Chance via (75 × CR) / (50 + CR)%.
            </div>
            <div>
              <span className="text-foreground font-medium">Crit + Headshot: </span>
              Critical Damage and Headshot Bonus add together on critical headshots instead of multiplying.
            </div>
            <div>
              <span className="text-foreground font-medium">Elemental multipliers: </span>
              Counter element = 100%, Energy = 75%, Same element = 67%, Physical vs. elemental = 50%, Weak element = 25%.
            </div>
          </div>
        </section>

        {/* Step 3 */}
        <section className="border border-border bg-surface p-5 space-y-2.5">
          <h2 className="font-header font-bold text-sm text-foreground">
            3. Finding the Best Perk Roll and the 3-Second Window
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Instead of hardcoding recommended perks, the engine tests every valid
            combination from the schematic&apos;s perk pools (Slots 1-5) and 6th perks
            at Legendary perk rarity, keeping only slots unlocked at the selected rarity
            and level.
          </p>
          <p className="text-sm text-muted leading-relaxed">
            Conditional 5th perks (+45% Damage to Afflicted or Snared targets) do not apply
            on the first shot against a fresh target. Rather than splitting the UI into Hit
            #1 and Hit #2+, we average sustained DPS (including magazine capacity and reload
            time) over a 3.0-second combat window:
          </p>
          <p className="text-sm text-foreground tabular-nums">
            Shots = max(1, FireRate × 3.0s) · Hit #1 weight = 1 / Shots · Hit #2+ weight = 1 - (1 / Shots)
          </p>
        </section>

        {/* Step 4 */}
        <section className="border border-border bg-surface p-5 space-y-2.5">
          <h2 className="font-header font-bold text-sm text-foreground">
            4. How Every 6th Perk Is Modeled
          </h2>
          <div className="divide-y divide-border text-sm">
            <div className="py-2 first:pt-0">
              <span className="font-medium text-foreground">Causes Affliction: </span>
              <span className="text-muted">
                Adds 1 tick/sec DoT (scaled by Tech, Offense, and HAD, crit-capable) and
                activates +45% vs. Afflicted from Hit #2+.
              </span>
            </div>
            <div className="py-2">
              <span className="font-medium text-foreground">Snare Target: </span>
              <span className="text-muted">
                Slows target by 30% for 6s, activates +45% vs. Snared from Hit #2+, and
                adds +10% to Handling.
              </span>
            </div>
            <div className="py-2">
              <span className="font-medium text-foreground">Stacking Damage / Heavy Blows: </span>
              <span className="text-muted">
                Ramps up per hit over the 3-second window, modeled as +18% average sustained damage.
              </span>
            </div>
            <div className="py-2">
              <span className="font-medium text-foreground">Stacking Crit Rating / Critical Frenzy: </span>
              <span className="text-muted">
                Ramps up Crit Rating per hit, modeled as +15% average crit DPS gain.
              </span>
            </div>
            <div className="py-2">
              <span className="font-medium text-foreground">Consecutive Headshot Bonus: </span>
              <span className="text-muted">
                Grants +30% damage after 5 headshots in a row, weighted by the 25% ranged headshot rate.
              </span>
            </div>
            <div className="py-2">
              <span className="font-medium text-foreground">Active Reload: </span>
              <span className="text-muted">
                Grants +1.7% damage and +1% reload speed per hit (up to 25 stacks), modeled as +16% DPS and +6% Handling.
              </span>
            </div>
            <div className="py-2">
              <span className="font-medium text-foreground">Paint the Field (Reload Explosion): </span>
              <span className="text-muted">
                Detonates hit marks on reload in a 0.5-tile radius, contributing AoE DPS across nearby targets.
              </span>
            </div>
            <div className="py-2">
              <span className="font-medium text-foreground">Headshot / Crit Explosions: </span>
              <span className="text-muted">
                Adds AoE splash DPS proportional to headshot rate or crit chance across 2.0 nearby targets.
              </span>
            </div>
            <div className="py-2">
              <span className="font-medium text-foreground">Chain Lightning: </span>
              <span className="text-muted">
                Strikes up to 6 nearby enemies on hit, modeled against 3.5 secondary targets for AoE DPS.
              </span>
            </div>
            <div className="py-2">
              <span className="font-medium text-foreground">Standing Still (Damage / Mist / Shield): </span>
              <span className="text-muted">
                Modeled at 55% realistic stationary uptime (+30.25% damage, Mist Monster share, or +8% Handling shield utility) with a small -5% Handling mobility penalty on damage variants.
              </span>
            </div>
            <div className="py-2 pb-0">
              <span className="font-medium text-foreground">Impact Break: </span>
              <span className="text-muted">
                Adds a small +4% bonus for extra damage when stunning or knocking back husks.
              </span>
            </div>
          </div>
        </section>

        {/* Step 5 */}
        <section className="border border-border bg-surface p-5 space-y-2.5">
          <h2 className="font-header font-bold text-sm text-foreground">
            5. Final 0-100 Weapon Score
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Single Target DPS and AoE DPS are normalized against the top PL 130 benchmark in
            the database using a square-root curve (sqrt(dps / maxDps) × 100) so extreme
            launcher burst does not squash assault rifles, SMGs, and bows into tiny numbers.
          </p>
          <p className="text-sm text-muted leading-relaxed">
            Handling (0-100) combines magazine firing uptime (55%), fire rate
            responsiveness (25%), and scaled impact (20%), plus 6th-perk utility modifiers.
            To avoid punishing pure single-target weapons for having zero AoE, Combat Score
            takes the higher of Single Target or a 65/35 Single Target + AoE blend:
          </p>
          <p className="text-sm text-foreground tabular-nums">
            Combat = max(SingleTarget, 0.65 × SingleTarget + 0.35 × AoE) · Weapon Score = 0.85 × Combat + 0.15 × Handling
          </p>
        </section>
      </div>
    </div>
  );
}
