# Weapon Score Specification

The **Weapon Score** (`0–100`) provides a single, transparent rating for comparing Fortnite: Save the World weapon schematics on `/weapons` and `/calculator` without exposing confusing `Hit #1 vs. Hit #2+` splits in primary tables.

## 1. Benchmark Baseline
Every schematic is evaluated under standardized endgame conditions so comparisons reflect the schematic itself rather than hero loadout differences:
- **Rarity & Level:** Highest supported rarity (`Legendary` or `Mythic`), **Level 50 (PL 130, 5-Star)**, all 5 perk slots at `Legendary` Perk-Up.
- **Evolution Path:** `Crystal` (Sunbeam) if `supportsCrystalEvolution` is `true`, otherwise `Ore` (Brightcore).
- **Element & Target:** `lockedElement` if fixed (e.g., `Energy` on Xenon Bow, `Nature` on Vacuum Tube Bow), otherwise `Energy` (`75%` effectiveness) against an elemental Husk.
- **Headshot Rate:** `25%` for ranged weapons with a `headshotMultiplier`; `0%` for melee weapons and launchers.
- **F.O.R.T. Stats:** Standardized `DEFAULT_FORT_STATS` (`Offense` / `Tech` / `Hero Ability Damage`).

## 2. Automatic God Roll Optimizer
Instead of hardcoding recommended perks per weapon, the engine enumerates all legal combinations from the schematic's `perkPools` (slots 1–5) and `sixthPerkOptions` (slot 6), selecting the loadout that maximizes the weapon's raw performance score.

## 3. 3-Second Engagement Window (Replacing Hit #1 vs. Hit #2+)
Conditional 5th perks (`+45% Damage to Afflicted` or `Snared` targets) only activate starting on **Hit #2+** once the matching 6th perk applies the status effect:
- Let $N = \max(1,\ \text{effectiveFireRate} \times 3.0\text{ s})$ be the expected shots/swings in a 3-second engagement window.
- **Hit #1** receives weight $\frac{1}{N}$; **Hit #2+** receives weight $\frac{N - 1}{N}$.
- Fast-firing weapons (e.g., ARs/SMGs) naturally realize ~95% of the conditional bonus, whereas slow single-shot weapons (e.g., Bows) realize a smaller effective share.

## 4. 6th Perk Modeling
- **Affliction:** Adds 1x `affliction.dpsContribution` (6-second DoT scaled by `Tech`, `Offense`, and `HAD`, crit-capable) and enables `+45% vs. Afflicted` on Hit #2+.
- **Snare (`-30%` Movement Speed):** Enables `+45% vs. Snared` on Hit #2+ and grants a small crowd-control utility bonus in Handling.
- **Standing Still (`+11%/s` up to `+55%`):** Modeled at a realistic `55%` combat uptime (`+30.25%` effective additive damage) rather than assuming 100% stationary play.
- **Chain Lightning (e.g., Vacuum Tube Bow):** Contributes AoE DPS across nearby targets (modeled against a standardized `2.5` secondary targets in range).
- **Headshot Explosion / Crit Explosion:** Contributes AoE splash DPS proportional to trigger probability (headshot rate or crit chance) across `2.0` nearby targets.
- **Intrinsic AoE Traits:** Launchers and piercing weapons (e.g., Xenon Bow) receive an intrinsic AoE splash factor for crowd-clear evaluation.

## 5. Final Score Formula (`0–100`)
Each sub-metric is normalized (`0–100`) against the highest benchmark in the evaluated catalog:

$$\text{Score} = 0.60 \times \text{SingleTarget}_{\text{norm}} + 0.25 \times \text{AoE}_{\text{norm}} + 0.15 \times \text{Handling}_{\text{norm}}$$

- **Single-Target (`60%`):** Effective sustained DPS over the 3-second engagement window (including reload cycles, crit math, conditional combos, and Affliction DoT).
- **AoE / Crowd Clear (`25%`):** Multi-target splash, Chain Lightning, piercing, and explosion 6th perks.
- **Handling & Utility (`15%`):** Magazine uptime (shooting time vs. reload time), base `Impact` stagger potential, and Snare crowd-control utility.
