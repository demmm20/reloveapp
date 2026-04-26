"use client";

import { useState } from "react";
import Image from "next/image";
import { resolveImage } from "@/utils/safe-image";

interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  /** Used by next/image's `sizes` and as the plain <img> aspect hint. */
  sizes?: string;
  className?: string;
  /** Set when the image is above the fold. Only applied for next/image. */
  priority?: boolean;
  /** Rendered when src is missing, invalid, or fails to load. */
  fallback?: React.ReactNode;
}

/**
 * Renders a remote image safely:
 * - Allow-listed host → next/image (server-optimized).
 * - Any other valid HTTPS URL → plain <img> (lazy, no SSRF risk).
 * - Missing/invalid URL or load error → `fallback`.
 *
 * Always renders inside a `relative` parent so `fill` works correctly.
 */
export default function SafeImage({
  src,
  alt,
  sizes,
  className,
  priority,
  fallback = null,
}: SafeImageProps): React.ReactNode {
  const [errored, setErrored] = useState(false);
  const resolved = resolveImage(src);

  if (!resolved || errored) {
    return fallback;
  }

  if (resolved.optimize) {
    return (
      <Image
        src={resolved.src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={className}
        onError={() => setErrored(true)}
      />
    );
  }

  // External host not on the allow-list — render as plain <img>, no proxy.
  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={resolved.src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      referrerPolicy="no-referrer"
      className={`absolute inset-0 h-full w-full ${className ?? ""}`}
      onError={() => setErrored(true)}
    />
  );
}
