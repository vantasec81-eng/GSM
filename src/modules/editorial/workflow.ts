import type { ArticleStatus } from "@/generated/prisma/enums";
import { can, type Actor, type Permission } from "@/modules/auth/permissions";

type Transition = {
  from: readonly ArticleStatus[];
  to: ArticleStatus;
  permission: Permission;
  /** Réservée à l'auteur, ou à qui peut modifier tous les articles. */
  ownership?: boolean;
};

/** Source unique des transitions (CLAUDE.md §8). */
export const TRANSITIONS = {
  submit: { from: ["DRAFT", "CHANGES_REQUESTED"], to: "SUBMITTED", permission: "articles.submit", ownership: true },
  revise: { from: ["CHANGES_REQUESTED"], to: "DRAFT", permission: "articles.update.own", ownership: true },
  requestChanges: { from: ["SUBMITTED"], to: "CHANGES_REQUESTED", permission: "articles.approve" },
  approve: { from: ["SUBMITTED"], to: "APPROVED", permission: "articles.approve" },
  schedule: { from: ["APPROVED"], to: "SCHEDULED", permission: "articles.publish" },
  unschedule: { from: ["SCHEDULED"], to: "APPROVED", permission: "articles.publish" },
  publish: { from: ["APPROVED", "SCHEDULED"], to: "PUBLISHED", permission: "articles.publish" },
  archive: { from: ["PUBLISHED"], to: "ARCHIVED", permission: "articles.publish" },
} as const satisfies Record<string, Transition>;

export type EditorialAction = keyof typeof TRANSITIONS;

export function checkTransition(
  actor: Actor,
  article: { authorId: string; status: ArticleStatus },
  action: EditorialAction,
): { ok: true; to: ArticleStatus } | { ok: false; code: "FORBIDDEN" | "CONFLICT" } {
  const t: Transition = TRANSITIONS[action];
  const isOwnerOrEditor = article.authorId === actor.id || can(actor.role, "articles.update.any");
  if (!can(actor.role, t.permission) || (t.ownership && !isOwnerOrEditor)) return { ok: false, code: "FORBIDDEN" };
  if (!t.from.includes(article.status)) return { ok: false, code: "CONFLICT" };
  return { ok: true, to: t.to };
}
