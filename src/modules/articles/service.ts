import "server-only";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import type { ArticleStatus } from "@/generated/prisma/enums";
import { getDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { slugify } from "@/lib/slug";
import { writeAudit } from "@/modules/analytics/audit";
import { can, canEditArticle, type Actor } from "@/modules/auth/permissions";
import type { Block } from "./content";
import { articleInputSchema, type ArticleInput } from "./schema";

export const PAGE_SIZE = 20;

/** Un journaliste ne voit que ses propres articles. */
function visibleTo(actor: Actor): Prisma.ArticleWhereInput {
  return { deletedAt: null, ...(!can(actor.role, "articles.update.any") && { authorId: actor.id }) };
}

function parse(input: ArticleInput) {
  const result = articleInputSchema.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    const where = issue?.path[0] === "content" ? `Bloc ${Number(issue.path[1]) + 1} : ` : "";
    throw new AppError("VALIDATION_ERROR", `${where}${issue?.message ?? "Données invalides"}`);
  }
  return result.data;
}

function parseId(id: string): string {
  const result = z.uuid().safeParse(id);
  if (!result.success) throw new AppError("NOT_FOUND", "Article introuvable");
  return result.data;
}

async function requireCategory(tx: Prisma.TransactionClient, id: string) {
  if (!(await tx.category.findFirst({ where: { id, isActive: true } }))) {
    throw new AppError("VALIDATION_ERROR", "Catégorie indisponible");
  }
}

async function uniqueSlug(tx: Prisma.TransactionClient, title: string, ignoreId?: string) {
  const base = slugify(title) || "article";
  const taken = await tx.article.findFirst({
    where: { slug: base, ...(ignoreId && { id: { not: ignoreId } }) },
    select: { id: true },
  });
  return taken ? `${base}-${crypto.randomUUID().slice(0, 8)}` : base;
}

async function setTags(tx: Prisma.TransactionClient, articleId: string, names: string[]) {
  const bySlug = new Map(names.map((name) => [slugify(name), name]));
  bySlug.delete("");
  await tx.articleTag.deleteMany({ where: { articleId } });
  for (const [slug, name] of bySlug) {
    const tag = await tx.tag.upsert({ where: { slug }, update: {}, create: { slug, name } });
    await tx.articleTag.create({ data: { articleId, tagId: tag.id } });
  }
}

async function requireMedia(tx: Prisma.TransactionClient, featuredImageId: string | null, content: Block[]) {
  const ids = [...new Set([...imageIds(content), ...(featuredImageId ? [featuredImageId] : [])])];
  if ((await tx.media.count({ where: { id: { in: ids } } })) !== ids.length) {
    throw new AppError("VALIDATION_ERROR", "Une image sélectionnée n'existe plus");
  }
}

/** Tient à jour les liens article ↔ média. */
const imageIds = (content: Block[]) => [...new Set(content.flatMap((b) => (b.type === "image" ? [b.mediaId] : [])))];

async function syncMedia(tx: Prisma.TransactionClient, articleId: string, content: Block[]) {
  const ids = imageIds(content);
  await tx.articleMedia.deleteMany({ where: { articleId } });
  await tx.articleMedia.createMany({ data: ids.map((mediaId, position) => ({ articleId, mediaId, position })) });
}

async function addRevision(
  tx: Prisma.TransactionClient,
  articleId: string,
  editorId: string,
  data: { title: string; excerpt: string | null; content: Prisma.InputJsonValue },
) {
  const last = await tx.articleRevision.aggregate({ where: { articleId }, _max: { revisionNumber: true } });
  await tx.articleRevision.create({
    data: {
      articleId,
      editorId,
      title: data.title,
      excerpt: data.excerpt,
      content: data.content,
      revisionNumber: (last._max.revisionNumber ?? 0) + 1,
    },
  });
}

export async function createArticle(actor: Actor, input: ArticleInput) {
  if (!can(actor.role, "articles.create")) throw new AppError("FORBIDDEN", "Action non autorisée");
  const { tags, isFeatured, ...data } = parse(input);

  return getDb().$transaction(async (tx) => {
    await requireCategory(tx, data.categoryId);
    await requireMedia(tx, data.featuredImageId, data.content);
    const article = await tx.article.create({
      data: {
        ...data,
        slug: await uniqueSlug(tx, data.title),
        authorId: actor.id,
        isFeatured: can(actor.role, "articles.publish") && isFeatured,
      },
    });
    await setTags(tx, article.id, tags);
    await syncMedia(tx, article.id, data.content);
    await addRevision(tx, article.id, actor.id, data);
    await writeAudit({ userId: actor.id, action: "article.create", entityType: "Article", entityId: article.id }, tx);
    return { id: article.id, updatedAt: article.updatedAt };
  });
}

/** `expectedUpdatedAt` : version affichée à l'utilisateur, pour ne rien écraser. */
export async function updateArticle(actor: Actor, articleId: string, input: ArticleInput, expectedUpdatedAt: Date) {
  const id = parseId(articleId);
  const { tags, isFeatured, ...data } = parse(input);

  return getDb().$transaction(async (tx) => {
    const article = await tx.article.findFirst({ where: { id, ...visibleTo(actor) } });
    if (!article) throw new AppError("NOT_FOUND", "Article introuvable");
    if (article.status === "ARCHIVED" || !canEditArticle(actor, article)) {
      throw new AppError("FORBIDDEN", "Cet article n'est pas modifiable dans son statut actuel");
    }
    if (["APPROVED", "SCHEDULED", "PUBLISHED"].includes(article.status) && data.content.length === 0) {
      throw new AppError("VALIDATION_ERROR", "Le contenu est obligatoire");
    }
    if (data.categoryId !== article.categoryId) await requireCategory(tx, data.categoryId);
    await requireMedia(tx, data.featuredImageId, data.content);

    const { count } = await tx.article.updateMany({
      where: { id, status: article.status, updatedAt: expectedUpdatedAt, deletedAt: null },
      data: {
        ...data,
        // L'URL d'un article déjà publié reste stable (06 §10.4).
        ...(!article.publishedAt && data.title !== article.title && { slug: await uniqueSlug(tx, data.title, id) }),
        ...(can(actor.role, "articles.publish") && { isFeatured }),
        updatedAt: new Date(),
      },
    });
    if (count !== 1) throw new AppError("CONFLICT", "L'article a été modifié entre-temps. Rechargez la page.");

    await setTags(tx, id, tags);
    await syncMedia(tx, id, data.content);
    const changed =
      data.title !== article.title ||
      data.excerpt !== article.excerpt ||
      JSON.stringify(data.content) !== JSON.stringify(article.content);
    if (changed) await addRevision(tx, id, actor.id, data);
    await writeAudit(
      { userId: actor.id, action: "article.update", entityType: "Article", entityId: id, metadata: { status: article.status } },
      tx,
    );
    const saved = await tx.article.findUniqueOrThrow({ where: { id }, select: { updatedAt: true } });
    return { id, updatedAt: saved.updatedAt };
  });
}

export function canDelete(actor: Actor, article: { authorId: string; status: ArticleStatus; publishedAt: Date | null }) {
  // Un article déjà publié s'archive, il ne se supprime pas.
  if (article.publishedAt) return false;
  if (can(actor.role, "articles.update.any")) return true;
  return article.authorId === actor.id && article.status === "DRAFT";
}

export async function deleteArticle(actor: Actor, articleId: string) {
  const id = parseId(articleId);
  await getDb().$transaction(async (tx) => {
    const article = await tx.article.findFirst({ where: { id, ...visibleTo(actor) } });
    if (!article) throw new AppError("NOT_FOUND", "Article introuvable");
    if (!canDelete(actor, article)) throw new AppError("FORBIDDEN", "Suppression non autorisée");
    const { count } = await tx.article.updateMany({
      where: { id, status: article.status, deletedAt: null },
      data: { deletedAt: new Date() },
    });
    if (count !== 1) throw new AppError("CONFLICT", "L'article a changé entre-temps");
    await writeAudit({ userId: actor.id, action: "article.delete", entityType: "Article", entityId: id }, tx);
  });
}

export async function getArticle(actor: Actor, articleId: string) {
  const id = z.uuid().safeParse(articleId);
  if (!id.success) return null;
  return getDb().article.findFirst({
    where: { id: id.data, ...visibleTo(actor) },
    include: {
      author: { select: { name: true } },
      category: { select: { name: true } },
      tags: { select: { tag: { select: { name: true } } } },
      reviews: { orderBy: { createdAt: "desc" }, include: { reviewer: { select: { name: true } } } },
    },
  });
}

export type ArticleFilters = { q?: string; status?: ArticleStatus; categoryId?: string; page?: number };

export async function listArticles(actor: Actor, filters: ArticleFilters) {
  const where: Prisma.ArticleWhereInput = {
    ...visibleTo(actor),
    ...(filters.status && { status: filters.status }),
    ...(filters.categoryId && { categoryId: filters.categoryId }),
    ...(filters.q && { title: { contains: filters.q, mode: "insensitive" } }),
  };
  const page = filters.page ?? 1;
  const db = getDb();
  const [items, total] = await Promise.all([
    db.article.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true, title: true, status: true, updatedAt: true, publishedAt: true,
        author: { select: { name: true } },
        category: { select: { name: true } },
      },
    }),
    db.article.count({ where }),
  ]);
  return { items, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}
