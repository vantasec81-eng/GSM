import "server-only";
import { getDb } from "@/lib/db";
import { can, type Actor } from "@/modules/auth/permissions";

export async function getDashboardMetrics(actor: Actor) {
  const db = getDb();
  // Un journaliste ne voit que les chiffres de ses propres articles.
  const scope = { deletedAt: null, ...(!can(actor.role, "articles.update.any") && { authorId: actor.id }) };

  const [groups, pendingComments] = await Promise.all([
    db.article.groupBy({ by: ["status"], where: scope, _count: true }),
    can(actor.role, "comments.moderate") ? db.comment.count({ where: { status: "PENDING" } }) : null,
  ]);
  const count = (status: string) => groups.find((g) => g.status === status)?._count ?? 0;

  return {
    drafts: count("DRAFT"),
    submitted: count("SUBMITTED"),
    published: count("PUBLISHED"),
    scheduled: count("SCHEDULED"),
    pendingComments,
  };
}
