import type { WeaponSubClass } from "@/lib/stw";

interface WeaponSilhouetteIconProps {
  subClass: WeaponSubClass;
  className?: string;
}

export function WeaponSilhouetteIcon({
  subClass,
  className = "w-6 h-6 text-foreground",
}: WeaponSilhouetteIconProps) {
  if (subClass === "bow") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M14 3c4 3.5 4 14.5 0 18" />
        <line x1="14" y1="3" x2="14" y2="21" />
        <line x1="4" y1="12" x2="20" y2="12" />
        <polyline points="17 9 20 12 17 15" />
      </svg>
    );
  }

  if (subClass === "sword" || subClass === "scythe" || subClass === "axe" || subClass === "spear" || subClass === "hardware" || subClass === "club") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M14.5 3.5 20.5 3.5 20.5 9.5 10 20 4 14 14.5 3.5Z" />
        <line x1="6" y1="12" x2="12" y2="18" />
        <line x1="3.5" y1="20.5" x2="7" y2="17" />
      </svg>
    );
  }

  if (subClass === "launcher") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <rect x="3" y="8" width="15" height="6" rx="1" />
        <path d="M18 9h3v4h-3" />
        <path d="M7 14v4h3v-4" />
        <path d="M13 14v3" />
      </svg>
    );
  }

  if (subClass === "shotgun") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M2 11h19v2.5H12l-2 3.5H7l1-3.5H2V11Z" />
        <line x1="13" y1="14.5" x2="18" y2="14.5" />
      </svg>
    );
  }

  if (subClass === "pistol") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M4 8h15v4h-9l-1.5 6H5.5L7 12H4V8Z" />
      </svg>
    );
  }

  // Assault / SMG / Sniper rifle silhouette
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M2 10h13l2-1.5h4v3h-4l-1.5 1.5h-2.5l1 5h-2.5l-1-5H7l-1.5 3.5H3L4 13H2v-3Z" />
      <line x1="9" y1="8" x2="13" y2="8" />
    </svg>
  );
}
