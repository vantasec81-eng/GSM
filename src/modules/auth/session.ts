import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { can, type Permission } from "./permissions";

/** Utilisateur actif de la requête. Rôle et statut sont relus en base à chaque requête. */
export const getCurrentUser = cache(async () => {
  // headers() d'abord : marque la page comme dynamique, elle n'est jamais pré-générée.
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session) return null;
  const user = await getDb().user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true, status: true },
  });
  return user?.status === "ACTIVE" ? user : null;
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  return user;
}

/** À appeler dans chaque page : un layout ne suffit pas à protéger les navigations. */
export async function requirePermission(permission: Permission) {
  const user = await requireUser();
  if (!can(user.role, permission)) redirect("/admin/acces-refuse");
  return user;
}
