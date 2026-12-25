import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-4 text-xl font-bold">Espace rédaction</h1>
      <LoginForm />
      <Link href="/mot-de-passe-oublie" className="mt-4 inline-block text-sm text-brand-500 underline">
        Mot de passe oublié ?
      </Link>
    </>
  );
}
