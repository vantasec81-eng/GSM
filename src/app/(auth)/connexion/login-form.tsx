"use client";

import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/shared/auth-form";
import { Field } from "@/components/ui/field";
import { authClient } from "@/lib/auth/client";

export function LoginForm() {
  const router = useRouter();
  return (
    <AuthForm
      submitLabel="Se connecter"
      onSubmit={async (data) => {
        const { error } = await authClient.signIn.email({
          email: String(data.get("email")),
          password: String(data.get("password")),
        });
        if (error) {
          return { error: error.status === 429 ? "Trop de tentatives. Patientez une minute." : "E-mail ou mot de passe incorrect." };
        }
        router.replace("/admin/dashboard");
        router.refresh();
        return {};
      }}
    >
      <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" required />
      <Field label="Mot de passe" name="password" type="password" autoComplete="current-password" required />
    </AuthForm>
  );
}
