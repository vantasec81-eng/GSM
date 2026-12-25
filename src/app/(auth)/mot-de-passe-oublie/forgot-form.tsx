"use client";

import { AuthForm } from "@/components/shared/auth-form";
import { Field } from "@/components/ui/field";
import { authClient } from "@/lib/auth/client";

export function ForgotForm() {
  return (
    <AuthForm
      submitLabel="Recevoir le lien"
      onSubmit={async (data) => {
        const { error } = await authClient.requestPasswordReset({
          email: String(data.get("email")),
          redirectTo: "/reinitialiser-mot-de-passe",
        });
        if (error) return { error: "Demande impossible pour le moment. Réessayez plus tard." };
        return { success: "Si un compte existe pour cette adresse, un e-mail vient d'être envoyé." };
      }}
    >
      <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" required />
    </AuthForm>
  );
}
