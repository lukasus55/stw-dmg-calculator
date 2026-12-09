"use client";

import Image from "next/image";
import { useState } from "react";

interface GameAssetImageProps {
  src: string | null | undefined;
  alt: string;
  size?: number;
  className?: string;
}

const FALLBACK_SRC = "/images/image-not-found.png";

export function GameAssetImage({
  src,
  alt,
  size = 64,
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
      className={`relative shrink-0 overflow-hidden rounded-sm border border-border bg-surface-muted flex items-center justify-center ${className}`}
    >
      <Image
        src={resolvedSrc}
        alt={alt}
        width={size}
        height={size}
        onError={() => setFailed(true)}
        className="w-full h-full object-contain"
      />
    </div>
  );
}
