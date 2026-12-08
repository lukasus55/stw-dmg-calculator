import { Crosshair, Flame, Sword, Target } from "lucide-react";
import type { WeaponSubClass } from "@/lib/stw";

interface WeaponCategoryIconProps {
  subClass: WeaponSubClass;
  className?: string;
}

export function WeaponCategoryIcon({
  subClass,
  className = "w-5 h-5 text-muted",
}: WeaponCategoryIconProps) {
  if (subClass === "bow" || subClass === "sniper") {
    return <Target className={className} aria-hidden="true" />;
  }
  if (
    subClass === "sword" ||
    subClass === "scythe" ||
    subClass === "axe" ||
    subClass === "hardware" ||
    subClass === "spear" ||
    subClass === "club"
  ) {
    return <Sword className={className} aria-hidden="true" />;
  }
  if (subClass === "launcher") {
    return <Flame className={className} aria-hidden="true" />;
  }
  return <Crosshair className={className} aria-hidden="true" />;
}
