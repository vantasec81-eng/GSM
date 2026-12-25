import { createHash, timingSafeEqual } from "node:crypto";

/** Vérifie `Authorization: Bearer <secret>` en temps constant. */
export function hasValidBearer(header: string | null, secret: string | undefined): boolean {
  if (!secret || !header?.startsWith("Bearer ")) return false;
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(header.slice(7)), digest(secret));
}
