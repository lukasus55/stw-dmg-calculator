# Weapon Score Specification

The **Weapon Score** (`0-100`) rates Fortnite: Save the World weapon schematics using real game data extracted from FModel JSON exports.

## 1. Benchmark Baseline
- **Rarity & Level:** Selected rarity (defaults to highest supported) and tier (defaults to Level 50 / PL 130), Legendary Perk-Up on unlocked slots.
- **Evolution Path:** `Crystal` (Sunbeam/Shadowshard) if supported at Tier 4+, otherwise `Ore` (Brightcore/Obsidian).
- **Element & Target:** `lockedElement` if fixed, otherwise evaluated against the default target mix (`80%` Physical + `20%` Elemental split evenly across Fire/Water/Nature) with `95%` Regular Husks and `5%` Mist Monsters.
- **Headshot Rate:** `25%` for ranged weapons with a `headshotMultiplier`; `0%` for melee weapons and launchers.
- **F.O.R.T. Stats:** `3,000` Offense, `3,000` Tech, `100` Hero Ability Damage.

## 2. God Roll Optimizer & 3-Second Engagement Window
The engine tests all valid combinations from `perkPools` (Slots 1-5) and `sixthPerks` (Slot 6), respecting unlock levels (`5, 10, 15, 15, 20, 25`) and rarity slot limits.

Conditional 5th perks (`+45%` vs. Afflicted or Snared) are blended over a `3.0s` engagement window:
- `Shots = max(1, effectiveFireRate * 3.0)`
- `Hit #1 weight = 1 / Shots`, `Hit #2+ weight = 1 - 1 / Shots`

## 3. 6th Perk Modeling
- **Causes Affliction:** Adds 1x `affliction.dpsContribution` + enables `+45% vs. Afflicted` on Hit #2+.
- **Snare Target:** Enables `+45% vs. Snared` on Hit #2+ and adds `+0.10` to Handling.
- **Stacking Damage / Heavy Blows:** `+18%` average sustained DPS uplift over 3s.
- **Stacking Crit Rating / Critical Frenzy:** `+15%` average crit DPS uplift over 3s.
- **Consecutive Headshot Bonus:** `+30%` damage weighted by `min(1, headshotRate * 2)`.
- **Active Reload:** `+16%` average DPS uplift and `+0.06` Handling.
- **Paint the Field (Reload Explosion):** `0.35 * 2.0` AoE splash multiplier.
- **Headshot / Crit Explosions:** `triggerChance * 2.0 * 0.5` AoE splash multiplier.
- **Chain Lightning:** `3.5` secondary target AoE multiplier.
- **Standing Still (Damage / Mist / Shield):** `55%` uptime (`+30.25%` damage, Mist Monster share, or `+0.08` Handling shield utility; `-0.05` mobility penalty on damage variants).
- **Impact Break:** `+4%` DPS bonus on stun/knockback procs.

## 4. Final Score Formula (`0-100`)
- `SingleTarget = sqrt(effectiveDps / maxSingle) * 100`
- `AoE = sqrt(aoeDps / maxAoe) * 100` (or `0` when `aoeDps == 0`)
- `Handling = (handlingRaw / maxHandling) * 100`
- `Combat = max(SingleTarget, 0.65 * SingleTarget + 0.35 * AoE)`
- `Weapon Score = 0.85 * Combat + 0.15 * Handling`
