"use client";

import Image from "next/image";
import { useState } from "react";
import type { Rarity } from "@/lib/stw";

interface GameAssetImageProps {
  src: string | null | undefined;
  alt: string;
  size?: number;
  glowRarity?: Rarity;
  className?: string;
}

const FALLBACK_SRC = "/images/image-not-found.png";

export function GameAssetImage({
  src,
  alt,
  size = 64,
  glowRarity,
  className = "",
}: GameAssetImageProps) {
  const [prevSrc, setPrevSrc] = useState(src);
  const [failed, setFailed] = useState(false);

  if (src !== prevSrc) {
    setPrevSrc(src);
    setFailed(false);
  }

  const resolvedSrc = !src || failed ? FALLBACK_SRC : src;

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden flex items-center justify-center ${className}`}
    >
      {glowRarity ? (
        <span
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle, color-mix(in srgb, var(--color-rarity-${glowRarity}) 55%, transparent) 0%, color-mix(in srgb, var(--color-rarity-${glowRarity}) 18%, transparent) 45%, transparent 72%)`,
          }}
          className="pointer-events-none absolute inset-0 z-0"
        />
      ) : null}
      <Image
        src={resolvedSrc}
        alt={alt}
        width={size}
        height={size}
        onError={() => setFailed(true)}
        className="relative z-10 w-full h-full object-contain"
      />
    </div>
  );
}
