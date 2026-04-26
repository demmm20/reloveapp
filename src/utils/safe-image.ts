/**
 * Hosts allowed in next.config.ts under images.remotePatterns.
 * Keep in sync — this client-side check is a guard so a stray URL from BE
 * doesn't crash a render with "hostname not configured".
 */
const ALLOWED_IMAGE_HOSTS: ReadonlySet<string> = new Set([
  "images.unsplash.com",
  "images.pexels.com",
  "preview.thenewsmarket.com",
  "upload.wikimedia.org",
  "i.redd.it",
  "i.ytimg.com",
  "res.cloudinary.com",
  "static.nike.com",
  "media.relove.co.id",
  "picsum.photos",
  "static.zara.net",
  "image.femaledaily.com",
  "encrypted-tbn0.gstatic.com",
  "encrypted-tbn1.gstatic.com",
  "encrypted-tbn2.gstatic.com",
  "encrypted-tbn3.gstatic.com",
  "cdn.relove.id",
  "placehold.co",
  "storage.googleapis.com",
]);

export type ResolvedImage =
  | { src: string; optimize: true }   // safe to feed to next/image
  | { src: string; optimize: false }  // render as plain <img>, host not allow-listed
  | null;                              // missing/invalid URL → caller should fall back

/**
 * Decide how to render a remote image URL.
 *
 * - Allow-listed host or relative path → next/image with optimization.
 * - Other valid HTTPS URL → plain `<img>` (no server-side fetch, no optimization).
 *   This avoids the cost/SSRF concerns of opening up `images.remotePatterns`
 *   while still letting brand logos hosted on the brand's own website render.
 * - Missing or unparseable URL → null (use the initials/placeholder fallback).
 */
export function resolveImage(src: string | null | undefined): ResolvedImage {
  if (!src) return null;
  if (src.startsWith("/")) return { src, optimize: true };
  try {
    const url = new URL(src);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (ALLOWED_IMAGE_HOSTS.has(url.hostname)) return { src, optimize: true };
    return { src, optimize: false };
  } catch {
    return null;
  }
}
