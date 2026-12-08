import {
  Crosshair,
  Gauge,
  Hammer,
  RefreshCw,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Target,
  Zap,
} from "lucide-react";
import { ElementIcon } from "@/components/stw/ElementIcon";
import type { PerkStatType, SixthPerkType } from "@/lib/stw";

export function PerkIcon({
  type,
  className = "w-4 h-4 text-foreground",
}: {
  type: PerkStatType;
  className?: string;
}) {
  if (type === "element_fire") return <ElementIcon element="fire" className={className} />;
  if (type === "element_water") return <ElementIcon element="water" className={className} />;
  if (type === "element_nature") return <ElementIcon element="nature" className={className} />;
  if (type === "element_energy") return <ElementIcon element="energy" className={className} />;
  if (type === "element_physical") return <ElementIcon element="physical" className={className} />;

  if (type === "crit_rating") return <Sparkles className={className} aria-hidden="true" />;
  if (type === "crit_damage") return <Zap className={className} aria-hidden="true" />;
  if (type === "fire_rate" || type === "attack_speed") {
    return <Gauge className={className} aria-hidden="true" />;
  }
  if (type === "reload_speed") return <RefreshCw className={className} aria-hidden="true" />;
  if (type === "magazine_size") return <Shield className={className} aria-hidden="true" />;
  if (type === "headshot_damage") return <Target className={className} aria-hidden="true" />;
  if (type === "impact") return <Hammer className={className} aria-hidden="true" />;
  if (type === "conditional_mist_monsters") return <Skull className={className} aria-hidden="true" />;
  if (type === "conditional_afflicted" || type === "conditional_snared") {
    return <Swords className={className} aria-hidden="true" />;
  }
  return <Crosshair className={className} aria-hidden="true" />;
}

export function SixthPerkIcon({
  type,
  className = "w-4 h-4 text-foreground",
}: {
  type: SixthPerkType;
  className?: string;
}) {
  if (type === "affliction") return <Skull className={className} aria-hidden="true" />;
  if (type === "chain_lightning") return <Zap className={className} aria-hidden="true" />;
  if (type === "headshot_explosion" || type === "crit_explosion") {
    return <Sparkles className={className} aria-hidden="true" />;
  }
  return <Swords className={className} aria-hidden="true" />;
}
