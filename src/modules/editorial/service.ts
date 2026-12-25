import "server-only";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { writeAudit } from "@/modules/analytics/audit";
import type { Actor } from "@/modules/auth/permissions";
import { notifyRoles, notifyUser } from "@/modules/notifications/service";
import { checkTransition, type EditorialAction } from "./workflow";

const payloadSchema = z.object({
  comment: z.string().trim().max(2000).optional(),
  scheduledAt: z.date().optional(),
  /** Version de l'article que la personne avait sous les yeux. */
  expectedUpdatedAt: z.date().optional(),
});

type Payload = z.input<typeof payloadSchema>;

function hasContent(content: Prisma.JsonValue): boolean {
  return Array.isArray(content) && content.length > 0;
}

/**
 * Seul point d'entrée des changements de statut. `actor` doit provenir de la session
 * serveur, jamais d'une donnée envoyée par le navigateur.
 */
export async function transitionArticle(
  actor: Actor,
  articleId: string,
  action: EditorialAction,
  input: Payload = {},
  now = new Date(),
) {
  const id = z.uuid().safeParse(articleId);
  const payload = payloadSchema.safeParse(input);
  if (!id.success || !payload.success) throw new AppError("VALIDATION_ERROR", "Données invalides");
  const { comment, scheduledAt, expectedUpdatedAt } = payload.data;

  return getDb().$transaction(async (tx) => {
    const article = await tx.article.findFirst({ where: { id: id.data, deletedAt: null } });
    if (!article) throw new AppError("NOT_FOUND", "Article introuvable");

    const check = checkTransition(actor, article, action);
    if (!check.ok) {
      throw new AppError(check.code, check.code === "FORBIDDEN" ? "Action non autorisée" : "Action impossible dans ce statut");
    }

    if (expectedUpdatedAt && expectedUpdatedAt.getTime() !== article.updatedAt.getTime()) {
      throw new AppError("CONFLICT", "L'article a été modifié entre-temps. Rechargez la page.");
    }
    if (action === "requestChanges" && !comment) {
      throw new AppError("VALIDATION_ERROR", "Un commentaire est obligatoire");
    }
    if (action === "schedule" && (!scheduledAt || scheduledAt <= now)) {
      throw new AppError("VALIDATION_ERROR", "La date de programmation doit être dans le futur");
    }
    if (["submit", "publish", "schedule"].includes(action) && (!article.title.trim() || !hasContent(article.content))) {
      throw new AppError("VALIDATION_ERROR", "Le titre et le contenu sont obligatoires");
    }

    // Écriture conditionnée au statut lu : empêche les doubles transitions concurrentes.
    const { count } = await tx.article.updateMany({
      where: { id: article.id, status: article.status, updatedAt: article.updatedAt, deletedAt: null },
      data: {
        status: check.to,
        ...(action === "schedule" && { scheduledAt }),
        ...((action === "unschedule" || action === "publish") && { scheduledAt: null }),
        ...(action === "publish" && { publishedAt: now }),
      },
    });
    if (count !== 1) throw new AppError("CONFLICT", "L'article a changé entre-temps");

    if (action === "approve" || action === "requestChanges") {
      await tx.editorialReview.create({
        data: {
          articleId: article.id,
          reviewerId: actor.id,
          decision: action === "approve" ? "APPROVED" : "CHANGES_REQUESTED",
          comment,
        },
      });
    }

    await writeAudit(
      {
        userId: actor.id,
        action: `article.${action}`,
        entityType: "Article",
        entityId: article.id,
        metadata: { from: article.status, to: check.to },
      },
      tx,
    );

    const about = { message: `« ${article.title} »`, resourceType: "Article", resourceId: article.id };
    const options = { tx, exceptUserId: actor.id, email: true };
    if (action === "submit") {
      await notifyRoles(["ADMIN", "EDITOR_IN_CHIEF"], { type: "ARTICLE_SUBMITTED", title: "Article à valider", ...about }, options);
    } else if (action === "approve" || action === "publish") {
      const type = action === "approve" ? "ARTICLE_APPROVED" : "ARTICLE_PUBLISHED";
      await notifyUser(article.authorId, { type, title: action === "approve" ? "Article approuvé" : "Article publié", ...about }, options);
    } else if (action === "requestChanges") {
      await notifyUser(article.authorId, { type: "ARTICLE_CHANGES_REQUESTED", title: "Corrections demandées", ...about }, options);
    }

    return { id: article.id, status: check.to };
  });
}

/** Tâche planifiée idempotente : publie les articles programmés arrivés à échéance. */
export async function publishDueArticles(now = new Date()) {
  const db = getDb();
  const due = await db.article.findMany({
    where: { status: "SCHEDULED", scheduledAt: { lte: now }, deletedAt: null },
    select: { id: true, title: true, authorId: true },
    orderBy: { scheduledAt: "asc" },
    take: 100,
  });

  let published = 0;
  for (const { id, title, authorId } of due) {
    await db.$transaction(async (tx) => {
      const { count } = await tx.article.updateMany({
        where: { id, status: "SCHEDULED", scheduledAt: { lte: now }, deletedAt: null },
        data: { status: "PUBLISHED", publishedAt: now, scheduledAt: null },
      });
      if (count !== 1) return; // déjà traité par une autre exécution
      await writeAudit({ userId: null, action: "article.publish_scheduled", entityType: "Article", entityId: id }, tx);
      await notifyUser(authorId, { type: "ARTICLE_PUBLISHED", title: "Article publié", message: `« ${title} »`, resourceType: "Article", resourceId: id }, { tx, email: true });
      published += 1;
    });
  }
  return { published };
}
