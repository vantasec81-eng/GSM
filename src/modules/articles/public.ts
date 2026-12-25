import "server-only";
import { cache } from "react";
import { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";

export const PUBLIC_PAGE_SIZE = 12;

/** Seule définition de « visible par un lecteur ». */
const published = (): Prisma.ArticleWhereInput => ({
  status: "PUBLISHED",
  deletedAt: null,
  publishedAt: { lte: new Date() },
});

/** Liste blanche : aucune donnée interne (e-mail, identifiant d'auteur, statut). */
const cardSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  publishedAt: true,
  featuredImage: { select: { id: true, altText: true, width: true, height: true } },
  category: { select: { name: true, slug: true } },
  author: { select: { name: true, journalistProfile: { select: { slug: true, isPublic: true } } } },
} satisfies Prisma.ArticleSelect;

export type ArticleCardData = Prisma.ArticleGetPayload<{ select: typeof cardSelect }>;

const newestFirst: Prisma.ArticleOrderByWithRelationInput[] = [{ publishedAt: "desc" }, { id: "asc" }];

export function listAuthorArticles(authorId: string) {
  return getDb().article.findMany({ where: { ...published(), authorId }, orderBy: newestFirst, take: 30, select: cardSelect });
}

/** Les plus consultés parmi les articles des 30 derniers jours. */
export function listPopularArticles() {
  return getDb().article.findMany({
    where: { ...published(), viewCount: { gt: 0 }, publishedAt: { lte: new Date(), gte: new Date(Date.now() - 30 * 86_400_000) } },
    orderBy: [{ viewCount: "desc" }, { publishedAt: "desc" }],
    take: 5,
    select: cardSelect,
  });
}

/** Colonne « à lire » d'une page article : les plus lus, complétés par les plus récents. */
export async function listSuggestedArticles(excludeId: string) {
  const popular = (await listPopularArticles()).filter((a) => a.id !== excludeId).slice(0, 5);
  if (popular.length) return { title: "Les plus lus", items: popular };
  const latest = await getDb().article.findMany({
    where: { ...published(), id: { not: excludeId } },
    orderBy: newestFirst,
    take: 5,
    select: cardSelect,
  });
  return { title: "Dernières actualités", items: latest };
}

export async function getHomeArticles() {
  const db = getDb();
  const featured =
    (await db.article.findFirst({ where: { ...published(), isFeatured: true }, orderBy: newestFirst, select: cardSelect })) ??
    (await db.article.findFirst({ where: published(), orderBy: newestFirst, select: cardSelect }));
  if (!featured) return { featured: null, latest: [], sections: [] };

  const [latest, categories] = await Promise.all([
    db.article.findMany({ where: { ...published(), id: { not: featured.id } }, orderBy: newestFirst, take: 6, select: cardSelect }),
    listPublicCategories(),
  ]);
  const sections = await Promise.all(
    categories.map(async (category) => ({
      category,
      articles: await db.article.findMany({
        where: { ...published(), id: { not: featured.id }, category: { slug: category.slug } },
        orderBy: newestFirst,
        take: 3,
        select: cardSelect,
      }),
    })),
  );
  return { featured, latest, sections: sections.filter((s) => s.articles.length > 0) };
}

export const listPublicCategories = cache(async () =>
  getDb().category.findMany({
    where: { isActive: true },
    orderBy: [{ position: "asc" }, { name: "asc" }],
    select: { name: true, slug: true, description: true },
  }),
);

export async function listCategoryArticles(categorySlug: string, page: number) {
  const where: Prisma.ArticleWhereInput = { ...published(), category: { slug: categorySlug, isActive: true } };
  const db = getDb();
  const [items, total] = await Promise.all([
    db.article.findMany({ where, orderBy: newestFirst, skip: (page - 1) * PUBLIC_PAGE_SIZE, take: PUBLIC_PAGE_SIZE, select: cardSelect }),
    db.article.count({ where }),
  ]);
  return { items, total, pages: Math.max(1, Math.ceil(total / PUBLIC_PAGE_SIZE)) };
}

export const getPublishedArticle = cache(async (slug: string) =>
  getDb().article.findFirst({
    where: { ...published(), slug },
    select: {
      ...cardSelect,
      content: true,
      seoTitle: true,
      seoDescription: true,
      updatedAt: true,
      tags: { select: { tag: { select: { name: true, slug: true } } } },
    },
  }),
);

export function listRelatedArticles(categorySlug: string, excludeId: string) {
  return getDb().article.findMany({
    where: { ...published(), category: { slug: categorySlug }, id: { not: excludeId } },
    orderBy: newestFirst,
    take: 3,
    select: cardSelect,
  });
}

export function listSitemapArticles() {
  return getDb().article.findMany({ where: published(), orderBy: newestFirst, take: 45_000, select: { slug: true, updatedAt: true } });
}

/** Recherche plein texte : titre, résumé, contenu, tags, rubrique et auteur. Requête paramétrée. */
export async function searchArticles(query: string, page: number) {
  const db = getDb();
  const rows = await db.$queryRaw<{ id: string; total: number }[]>`
    WITH documents AS (
      SELECT a."id", a."publishedAt",
        setweight(to_tsvector('french', unaccent(a."title")), 'A') ||
        setweight(to_tsvector('french', unaccent(concat_ws(' ', a."excerpt", c."name", u."name",
          (SELECT string_agg(t."name", ' ') FROM "article_tags" x JOIN "tags" t ON t."id" = x."tagId" WHERE x."articleId" = a."id")))), 'B') ||
        setweight(to_tsvector('french', unaccent(concat_ws(' ',
          jsonb_path_query_array(a."content", '$[*].text')::text,
          jsonb_path_query_array(a."content", '$[*].items[*]')::text))), 'C') AS document
      FROM "articles" a
      JOIN "categories" c ON c."id" = a."categoryId"
      JOIN "users" u ON u."id" = a."authorId"
      WHERE a."status" = 'PUBLISHED' AND a."deletedAt" IS NULL AND a."publishedAt" <= now()
    )
    SELECT "id", (count(*) OVER ())::int AS total
    FROM documents, websearch_to_tsquery('french', unaccent(${query})) AS q
    WHERE document @@ q
    ORDER BY ts_rank(document, q) DESC, "publishedAt" DESC, "id"
    LIMIT ${PUBLIC_PAGE_SIZE} OFFSET ${(page - 1) * PUBLIC_PAGE_SIZE}`;

  const ids = rows.map((r) => r.id);
  const found = await db.article.findMany({ where: { ...published(), id: { in: ids } }, select: cardSelect });
  const items = ids.flatMap((id) => found.filter((a) => a.id === id));
  const total = rows[0]?.total ?? 0;
  return { items, total, pages: Math.max(1, Math.ceil(total / PUBLIC_PAGE_SIZE)) };
}
