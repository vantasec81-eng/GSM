import "server-only";
import { getDb } from "@/lib/db";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { fingerprint } from "@/lib/security/visitor";

/** Une consultation par visiteur et par article toutes les 6 heures. Mesure indicative. */
export async function recordView(slug: string, visitor: { ip: string; agent: string }) {
  if (/bot|crawl|spider|headless/i.test(visitor.agent)) return;
  const id = fingerprint("view", visitor.ip, visitor.agent);
  if (!(await consumeRateLimit("view", `${id}:${slug}`, 1, 6 * 60 * 60_000))) return;
  // SQL direct : un compteur ne doit pas modifier la date de mise à jour de l'article.
  await getDb().$executeRaw`UPDATE "articles" SET "viewCount" = "viewCount" + 1
    WHERE "slug" = ${slug} AND "status" = 'PUBLISHED' AND "deletedAt" IS NULL`;
}
