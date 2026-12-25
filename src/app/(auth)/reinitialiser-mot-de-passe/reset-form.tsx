"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthForm } from "@/components/shared/auth-form";
import { Field } from "@/components/ui/field";
import { authClient } from "@/lib/auth/client";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/constants";

export function ResetForm({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  if (done) {
    return (
      <p role="status">
        Mot de passe enregistré. <Link href="/connexion" className="text-brand-500 underline">Se connecter</Link>
      </p>
    );
  }
  return (
    <AuthForm
      submitLabel="Enregistrer"
      onSubmit={async (data) => {
        const password = String(data.get("password"));
        if (password !== String(data.get("confirmation"))) return { error: "Les deux mots de passe diffèrent." };
        const { error } = await authClient.resetPassword({ newPassword: password, token });
        if (error) return { error: "Lien invalide ou expiré. Demandez un nouveau lien." };
        setDone(true);
        return {};
      }}
    >
      <Field label="Nouveau mot de passe" name="password" type="password" autoComplete="new-password" required
        minLength={PASSWORD_MIN_LENGTH} description={`${PASSWORD_MIN_LENGTH} caractères minimum.`} />
      <Field label="Confirmation" name="confirmation" type="password" autoComplete="new-password" required minLength={PASSWORD_MIN_LENGTH} />
    </AuthForm>
  );
}
