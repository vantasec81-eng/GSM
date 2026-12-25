import "server-only";
import { z } from "zod";
import type { CommentStatus } from "@/generated/prisma/enums";
import { getDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { fingerprint } from "@/lib/security/visitor";
import { writeAudit } from "@/modules/analytics/audit";
import { assertCan } from "@/modules/auth/assert";
import type { Actor } from "@/modules/auth/permissions";
import { notifyRoles } from "@/modules/notifications/service";
import { getSetting } from "@/modules/settings/service";

const submissionSchema = z.object({
  articleId: z.uuid(),
  name: z.string().trim().min(2, "Indiquez votre nom").max(60),
  content: z.string().trim().min(3, "Message trop court").max(2000, "2 000 caractères maximum"),
  consent: z.literal(true, "Acceptez les conditions de publication"),
});

/** Publié aussitôt ; la modération intervient après coup. `website` est un piège à robots. */
export async function submitComment(input: z.input<typeof submissionSchema> & { website?: string }, ip: string) {
  if (input.website) return;
  const data = submissionSchema.parse(input);
  if (!(await getSetting("commentsEnabled"))) throw new AppError("FORBIDDEN", "Les commentaires sont fermés");
  if (!(await consumeRateLimit("comment", ip, 5, 10 * 60_000))) {
    throw new AppError("FORBIDDEN", "Trop d'envois. Réessayez dans quelques minutes.");
  }
  const db = getDb();
  const article = await db.article.findFirst({
    where: { id: data.articleId, status: "PUBLISHED", deletedAt: null },
    select: { id: true, title: true },
  });
  if (!article) throw new AppError("NOT_FOUND", "Article introuvable");
  // Double envoi : accepté silencieusement, enregistré une fois.
  if (await db.comment.findFirst({ where: { articleId: article.id, content: data.content, authorName: data.name } })) return;

  const spam = (data.content.match(/https?:\/\/|www\./gi)?.length ?? 0) > 2;
  await db.comment.create({
    data: {
      articleId: article.id,
      authorName: data.name,
      content: data.content,
      status: spam ? "SPAM" : "APPROVED",
      ipHash: fingerprint("comment", ip),
    },
  });
  if (!spam) {
    await notifyRoles(["ADMIN", "EDITOR_IN_CHIEF"], {
      type: "COMMENT_PENDING", title: "Nouveau commentaire", message: `Sur « ${article.title} »`,
    });
  }
}

/** Lecture publique : jamais l'empreinte ni les anciens e-mails. */
export function listApprovedComments(articleId: string) {
  return getDb().comment.findMany({
    where: { articleId, status: "APPROVED" },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    take: 200,
    select: { id: true, authorName: true, content: true, createdAt: true },
  });
}

export function listComments(actor: Actor, status: CommentStatus) {
  assertCan(actor, "comments.moderate");
  return getDb().comment.findMany({
    where: { status },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: 100,
    include: { article: { select: { title: true, slug: true } } },
  });
}

const decisionSchema = z.enum(["APPROVED", "REJECTED", "SPAM"]);

export async function moderateComment(actor: Actor, id: string, decision: string) {
  assertCan(actor, "comments.moderate");
  const status = decisionSchema.parse(decision);
  const commentId = z.uuid().parse(id);
  await getDb().$transaction(async (tx) => {
    const { count } = await tx.comment.updateMany({ where: { id: commentId }, data: { status, moderatedById: actor.id, moderatedAt: new Date() } });
    if (!count) throw new AppError("NOT_FOUND", "Commentaire introuvable");
    await writeAudit({ userId: actor.id, action: `comment.${status.toLowerCase()}`, entityType: "Comment", entityId: commentId }, tx);
  });
}

export async function deleteComment(actor: Actor, id: string) {
  assertCan(actor, "comments.moderate");
  const commentId = z.uuid().parse(id);
  await getDb().$transaction(async (tx) => {
    await tx.comment.delete({ where: { id: commentId } });
    await writeAudit({ userId: actor.id, action: "comment.delete", entityType: "Comment", entityId: commentId }, tx);
  });
}
