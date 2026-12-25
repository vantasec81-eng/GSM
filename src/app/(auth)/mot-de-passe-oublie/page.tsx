import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "./forgot-form";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="mb-4 text-xl font-bold">Mot de passe oublié</h1>
      <ForgotForm />
      <Link href="/connexion" className="mt-4 inline-block text-sm text-brand-500 underline">Retour à la connexion</Link>
    </>
  );
}
