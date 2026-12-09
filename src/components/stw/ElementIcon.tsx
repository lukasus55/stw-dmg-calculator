import Image from "next/image";
import type { ElementType } from "@/lib/stw";

interface ElementIconProps {
  element: ElementType;
  className?: string;
}

const ELEMENT_ICON_SRC: Record<ElementType, string> = {
  physical: "/images/elements/physical.png",
  energy: "/images/elements/energy.png",
  fire: "/images/elements/fire.png",
  water: "/images/elements/water.png",
  nature: "/images/elements/nature.png",
};

export function ElementIcon({ element, className = "w-4 h-4" }: ElementIconProps) {
  return (
    <Image
      src={ELEMENT_ICON_SRC[element]}
      alt=""
      width={24}
      height={24}
      aria-hidden="true"
      className={`object-contain shrink-0 ${className}`}
    />
  );
}
