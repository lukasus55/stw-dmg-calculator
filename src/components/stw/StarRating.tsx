interface StarRatingProps {
  level: number;
}

export function StarRating({ level }: StarRatingProps) {
  const baseStars = Math.min(5, Math.max(1, Math.ceil(level / 10)));
  const superchargers = level > 50 ? Math.min(5, Math.floor((level - 50) / 2)) : 0;

  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${baseStars} stars${superchargers > 0 ? `, ${superchargers} superchargers` : ""}`}
    >
      {Array.from({ length: baseStars }).map((_, idx) => {
        const isSupercharged = idx < superchargers;
        return (
          <svg
            key={idx}
            viewBox="0 0 20 20"
            fill="currentColor"
            className={`w-3.5 h-3.5 ${
              isSupercharged ? "text-element-energy" : "text-rarity-legendary"
            }`}
            aria-hidden="true"
          >
            <path d="M10 1.5 12.6 6.8l5.9.9-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.9L10 1.5Z" />
          </svg>
        );
      })}
    </div>
  );
}
