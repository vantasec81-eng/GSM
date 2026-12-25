"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

type Result = { error?: string; success?: string };

type AuthFormProps = {
  submitLabel: string;
  onSubmit: (data: FormData) => Promise<Result>;
  children: React.ReactNode;
};

export function AuthForm({ submitLabel, onSubmit, children }: AuthFormProps) {
  const [result, setResult] = useState<Result>({});
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setResult({});
    try {
      setResult(await onSubmit(data));
    } catch {
      setResult({ error: "Connexion au serveur impossible. Réessayez." });
    } finally {
      setPending(false);
    }
  }

  // method="post" : avant hydratation, le mot de passe ne doit jamais partir dans l'URL.
  return (
    <form method="post" onSubmit={handleSubmit} className="space-y-4">
      {children}
      {result.error && <p role="alert" className="rounded-md bg-danger-50 p-3 text-sm text-neutral-900">{result.error}</p>}
      {result.success && <p role="status" className="rounded-md bg-success-50 p-3 text-sm text-neutral-900">{result.success}</p>}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Patientez…" : submitLabel}
      </Button>
    </form>
  );
}
