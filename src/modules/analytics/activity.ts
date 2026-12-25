import "server-only";
import { getDb } from "@/lib/db";
import { assertCan } from "@/modules/auth/assert";
import { can, type Actor } from "@/modules/auth/permissions";

export const ACTION_LABELS: Record<string, string> = {
  "article.create": "Article créé", "article.update": "Article modifié", "article.delete": "Article supprimé",
  "article.submit": "Article soumis", "article.revise": "Retour en brouillon", "article.approve": "Article approuvé",
  "article.requestChanges": "Corrections demandées", "article.schedule": "Publication programmée",
  "article.unschedule": "Programmation annulée", "article.publish": "Article publié", "article.publish_scheduled": "Publication automatique",
  "article.archive": "Article archivé", "media.upload": "Média importé", "media.delete": "Média supprimé",
  "comment.approved": "Commentaire publié", "comment.rejected": "Commentaire refusé", "comment.spam": "Commentaire signalé",
  "comment.delete": "Commentaire supprimé",
};

export async function getRecentActivity(actor: Actor) {
  const db = getDb();
  // Un journaliste ne voit que l'activité de ses articles.
  const own = can(actor.role, "articles.update.any")
    ? undefined
    : (await db.article.findMany({ where: { authorId: actor.id }, select: { id: true } })).map((a) => a.id);
  return db.auditLog.findMany({
    where: own ? { entityType: "Article", entityId: { in: own } } : { action: { in: Object.keys(ACTION_LABELS) } },
    orderBy: { createdAt: "desc" },
    take: 10,
    select: { id: true, action: true, createdAt: true, user: { select: { name: true } } },
  });
}

export const AUDIT_PAGE_SIZE = 50;

export async function listAuditLogs(actor: Actor, page: number) {
  assertCan(actor, "audit.read");
  const [items, total] = await Promise.all([
    getDb().auditLog.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * AUDIT_PAGE_SIZE,
      take: AUDIT_PAGE_SIZE,
      select: { id: true, action: true, entityType: true, entityId: true, createdAt: true, user: { select: { name: true } } },
    }),
    getDb().auditLog.count(),
  ]);
  return { items, pages: Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE)) };
}
