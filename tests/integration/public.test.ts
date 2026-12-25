import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/db";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { getHomeArticles, getPublishedArticle, listCategoryArticles, listSitemapArticles, listSuggestedArticles, searchArticles } from "@/modules/articles/public";
import { createUser, resetDatabase } from "../helpers";

beforeAll(async () => {
  await resetDatabase();
  const author = await createUser("JOURNALIST");
  const category = await getDb().category.create({ data: { name: "Économie", slug: "economie" } });
  const statuses = ["DRAFT", "SUBMITTED", "CHANGES_REQUESTED", "APPROVED", "SCHEDULED", "PUBLISHED", "ARCHIVED"] as const;
  const base = { authorId: author.id, categoryId: category.id, content: [{ type: "paragraph", text: "La récolte d'arachide" }] };
  for (const status of statuses) {
    await getDb().article.create({
      data: { ...base, status, title: `Budget ${status}`, slug: status.toLowerCase(), publishedAt: new Date(Date.now() - 1000), scheduledAt: new Date() },
    });
  }
  await getDb().article.create({ data: { ...base, status: "PUBLISHED", title: "Budget supprimé", slug: "supprime", publishedAt: new Date(), deletedAt: new Date() } });
});

describe("site public", () => {
  it("n'expose que les articles publiés et non supprimés", async () => {
    const home = await getHomeArticles();
    expect(home.featured?.slug).toBe("published");
    expect(home.latest).toEqual([]);
    expect((await listCategoryArticles("economie", 1)).total).toBe(1);
    expect((await listSitemapArticles()).map((a) => a.slug)).toEqual(["published"]);
    expect((await searchArticles("budget", 1)).items.map((a) => a.slug)).toEqual(["published"]);
    for (const slug of ["draft", "scheduled", "archived", "supprime"]) expect(await getPublishedArticle(slug)).toBeNull();
  });

  it("ne suggère que des articles publics, jamais celui en cours de lecture", async () => {
    const current = await getDb().article.findUniqueOrThrow({ where: { slug: "published" } });
    expect((await listSuggestedArticles(current.id)).items).toEqual([]);
    expect((await listSuggestedArticles(crypto.randomUUID())).items.map((x) => x.slug)).toEqual(["published"]);
  });

  it("ne renvoie aucune donnée privée de l'auteur", async () => {
    const article = await getPublishedArticle("published");
    expect(Object.keys(article?.author ?? {})).toEqual(["name", "journalistProfile"]);
    expect(JSON.stringify(article)).not.toContain("userId");
    expect(JSON.stringify(article)).not.toContain("@example.test");
  });

  it("cherche sans tenir compte des accents, dans le contenu et la rubrique, mais pas les noms de blocs", async () => {
    for (const q of ["recolte", "RÉCOLTE", "economie"]) expect((await searchArticles(q, 1)).total).toBe(1);
    expect((await searchArticles("paragraph", 1)).total).toBe(0);
    expect((await searchArticles("'; DROP TABLE articles; --", 1)).total).toBe(0);
  });

  it("limite puis rouvre après la fenêtre", async () => {
    const now = Date.now();
    const hit = (at: number) => consumeRateLimit("test", "1.2.3.4", 2, 1000, at);
    expect([await hit(now), await hit(now), await hit(now)]).toEqual([true, true, false]);
    expect(await hit(now + 1001)).toBe(true);
  });

  it("stocke les dates au bon instant, quel que soit le fuseau du serveur", async () => {
    const article = await getDb().article.findUniqueOrThrow({ where: { slug: "published" } });
    const [row] = await getDb().$queryRaw<{ epoch: number }[]>`
      SELECT extract(epoch FROM "publishedAt")::float8 AS epoch FROM "articles" WHERE "slug" = 'published'`;
    expect(Math.abs((row?.epoch ?? 0) * 1000 - (article.publishedAt?.getTime() ?? 0))).toBeLessThan(1);
  });
});
