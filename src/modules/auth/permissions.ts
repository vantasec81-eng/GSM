import type { ArticleStatus, UserRole } from "@/generated/prisma/enums";

const ALL = ["ADMIN", "EDITOR_IN_CHIEF", "JOURNALIST"] as const;
const EDITORS = ["ADMIN", "EDITOR_IN_CHIEF"] as const;
const ADMINS = ["ADMIN"] as const;

/** Matrice unique (07 §3.3, 08 §6.2). Tout ce qui n'y figure pas est refusé. */
export const PERMISSIONS = {
  "dashboard.view": ALL,
  "articles.read": ALL,
  "articles.create": ALL,
  "articles.update.own": ALL,
  "articles.update.any": EDITORS,
  "articles.submit": ALL,
  "articles.approve": EDITORS,
  "articles.publish": EDITORS,
  "categories.manage": EDITORS,
  "media.read": ALL,
  "media.upload": ALL,
  "media.manage": EDITORS,
  "comments.moderate": EDITORS,
  "users.manage": ADMINS,
  "settings.manage": ADMINS,
  // « Selon autorisation » pour le rédacteur en chef : aucun mécanisme d'attribution
  // n'est spécifié, donc refus par défaut.
  "advertising.manage": ADMINS,
  "audit.read": ADMINS,
} as const satisfies Record<string, readonly UserRole[]>;

export type Permission = keyof typeof PERMISSIONS;

export type Actor = { id: string; role: UserRole };

export function can(role: UserRole, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly UserRole[]).includes(role);
}

/** Propriété + statut : un journaliste ne modifie que ses brouillons ou articles à corriger. */
export function canEditArticle(actor: Actor, article: { authorId: string; status: ArticleStatus }): boolean {
  if (can(actor.role, "articles.update.any")) return true;
  return article.authorId === actor.id && (article.status === "DRAFT" || article.status === "CHANGES_REQUESTED");
}
