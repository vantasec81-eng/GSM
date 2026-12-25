import type { Permission } from "@/modules/auth/permissions";

export const NAVIGATION: { label: string; permission: Permission; href: string }[] = [
  { label: "Tableau de bord", permission: "dashboard.view", href: "/admin/dashboard" },
  { label: "Articles", permission: "articles.read", href: "/admin/articles" },
  { label: "Validation éditoriale", permission: "articles.approve", href: "/admin/articles/validation" },
  { label: "Catégories", permission: "categories.manage", href: "/admin/categories" },
  { label: "Médias", permission: "media.read", href: "/admin/medias" },
  { label: "Commentaires", permission: "comments.moderate", href: "/admin/commentaires" },
  { label: "Publicités", permission: "advertising.manage", href: "/admin/publicites" },
  { label: "Utilisateurs", permission: "users.manage", href: "/admin/utilisateurs" },
  { label: "Paramètres", permission: "settings.manage", href: "/admin/parametres" },
  { label: "Journal d'audit", permission: "audit.read", href: "/admin/journal" },
  { label: "Mon profil", permission: "dashboard.view", href: "/admin/profil" },
];
