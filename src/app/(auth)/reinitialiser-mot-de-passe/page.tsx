import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "./reset-form";

export const metadata: Metadata = { title: "Nouveau mot de passe", referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <>
      <h1 className="mb-4 text-xl font-bold">Nouveau mot de passe</h1>
      {token ? (
        <ResetForm token={token} />
      ) : (
        <p>
          Lien invalide ou expiré.{" "}
          <Link href="/mot-de-passe-oublie" className="text-brand-500 underline">Demander un nouveau lien</Link>
        </p>
      )}
    </>
  );
}
