import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/modules/auth/session";

export const metadata: Metadata = { title: "Accès refusé" };

export default async function ForbiddenPage() {
  await requireUser();
  return (
    <>
      <h1 className="text-2xl font-bold">Accès refusé</h1>
      <p className="mt-2 text-neutral-600">Votre rôle ne permet pas d&apos;ouvrir cette page.</p>
      <Link href="/admin/dashboard" className="mt-4 inline-block text-brand-500 underline">Retour au tableau de bord</Link>
    </>
  );
}
