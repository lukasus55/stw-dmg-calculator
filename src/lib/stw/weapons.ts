import weaponsData from "../../data/weapons.json" with { type: "json" };
import type { WeaponSchematic } from "./types.ts";

export const WEAPONS: WeaponSchematic[] = weaponsData as WeaponSchematic[];

export function getWeaponBySlug(slug: string): WeaponSchematic | undefined {
  return WEAPONS.find((weapon) => weapon.slug === slug);
}
