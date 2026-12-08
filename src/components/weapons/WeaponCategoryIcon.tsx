import { WeaponSilhouetteIcon } from "@/components/stw/WeaponSilhouetteIcon";
import type { WeaponSubClass } from "@/lib/stw";

interface WeaponCategoryIconProps {
  subClass: WeaponSubClass;
  className?: string;
}

export function WeaponCategoryIcon({
  subClass,
  className = "w-5 h-5 text-muted",
}: WeaponCategoryIconProps) {
  return <WeaponSilhouetteIcon subClass={subClass} className={className} />;
}
