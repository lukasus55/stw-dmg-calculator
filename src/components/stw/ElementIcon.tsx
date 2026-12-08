import type { ElementType } from "@/lib/stw";

interface ElementIconProps {
  element: ElementType;
  className?: string;
}

const ELEMENT_COLOR_CLASS: Record<ElementType, string> = {
  physical: "text-element-physical",
  energy: "text-element-energy",
  fire: "text-element-fire",
  water: "text-element-water",
  nature: "text-element-nature",
};

export function ElementIcon({ element, className = "w-4 h-4" }: ElementIconProps) {
  const color = ELEMENT_COLOR_CLASS[element];

  if (element === "fire") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={`${color} ${className}`} aria-hidden="true">
        <path d="M12.8 2.2c.3 3.1-1.5 5.1-3.3 6.8-1.4 1.3-2.5 2.7-2.5 4.8 0 2.9 2.2 5.2 5 5.2 3.1 0 5.5-2.5 5.5-5.8 0-2.4-1.1-4.5-2.4-6.1-.2 1.4-.9 2.5-2.1 3.1.4-2.4.1-5.4-.2-8Z" />
      </svg>
    );
  }

  if (element === "water") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={`${color} ${className}`} aria-hidden="true">
        <path d="M12 2.5C8.5 7.2 6 10.6 6 14a6 6 0 0 0 12 0c0-3.4-2.5-6.8-6-11.5Zm-2 13.8a2.8 2.8 0 0 1-1.5-2.8c0-.5.4-.8.8-.8.5 0 .8.3.8.8 0 .8.4 1.4 1 1.7.4.2.6.7.4 1.1-.3.4-.9.4-1.5 0Z" />
      </svg>
    );
  }

  if (element === "nature") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={`${color} ${className}`} aria-hidden="true">
        <path d="M13.5 2 5 13h6l-1.5 9L19 11h-6l.5-9Z" />
      </svg>
    );
  }

  if (element === "energy") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`${color} ${className}`} aria-hidden="true">
        <circle cx="12" cy="12" r="4" fill="currentColor" />
        <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(35 12 12)" />
        <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-35 12 12)" />
      </svg>
    );
  }

  // Physical: stylized bullet / kinetic hexagon
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={`${color} ${className}`} aria-hidden="true">
      <path d="M12 3 7 8.5V19h10V8.5L12 3Zm-3 14v-6h6v6H9Z" />
    </svg>
  );
}
