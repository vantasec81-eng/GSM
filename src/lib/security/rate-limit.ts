import "server-only";
import { createHash } from "node:crypto";
import { getDb } from "@/lib/db";

/** Adresse du client. Le reverse proxy doit écraser X-Forwarded-For (voir README). */
export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
}

/**
 * Fenêtre fixe persistée en base : partagée entre instances, sans Redis (08 §9.3).
 * L'identifiant est haché : aucune adresse IP n'est conservée en clair.
 */
export async function consumeRateLimit(scope: string, identifier: string, max: number, windowMs: number, now = Date.now()) {
  const key = `app:${scope}:${createHash("sha256").update(identifier).digest("hex")}`;
  const start = now - windowMs;
  const [row] = await getDb().$queryRaw<{ count: number }[]>`
    INSERT INTO "rate_limits" ("id", "key", "count", "lastRequest") VALUES (gen_random_uuid(), ${key}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "rate_limits"."lastRequest" <= ${start} THEN 1 ELSE "rate_limits"."count" + 1 END,
      "lastRequest" = CASE WHEN "rate_limits"."lastRequest" <= ${start} THEN ${now} ELSE "rate_limits"."lastRequest" END
    RETURNING "count"`;
  return (row?.count ?? 1) <= max;
}
