"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { ActionResult } from "@/lib/actions";

function useAction() {
  const router = useRouter();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const run = (work: () => Promise<ActionResult>, done?: () => void) =>
    start(async () => {
      try {
        const next = await work();
        setResult(next);
        if (next.ok) {
          done?.();
          router.refresh();
        }
      } catch {
        setResult({ ok: false, error: "Connexion au serveur impossible." });
      }
    });
  return { result, pending, run };
}

function Feedback({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  return result.ok
    ? result.message && <p role="status" className="w-full rounded-md bg-success-50 p-2 text-sm break-all">{result.message}</p>
    : <p role="alert" className="w-full rounded-md bg-danger-50 p-2 text-sm">{result.error}</p>;
}

type FormProps = {
  action: (data: FormData) => Promise<ActionResult>;
  submitLabel: string;
  resetOnSuccess?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function ActionForm({ action, submitLabel, resetOnSuccess, className = "flex flex-wrap items-end gap-3", children }: FormProps) {
  const { result, pending, run } = useAction();
  return (
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        run(() => action(data), resetOnSuccess ? () => form.reset() : undefined);
      }}
    >
      {children}
      <Button type="submit" variant="outline" disabled={pending}>{submitLabel}</Button>
      <Feedback result={result} />
    </form>
  );
}

type ButtonProps = {
  action: () => Promise<ActionResult>;
  label: string;
  confirm?: string;
  destructive?: boolean;
};

export function ActionButton({ action, label, confirm, destructive }: ButtonProps) {
  const { result, pending, run } = useAction();
  const button = (
    <Button type="button" size="sm" variant={destructive ? "ghost" : "secondary"} disabled={pending} onClick={confirm ? undefined : () => run(action)}>
      {label}
    </Button>
  );
  return (
    <>
      {confirm ? (
        <ConfirmDialog trigger={button} title={`${label} ?`} description={confirm} confirmLabel="Confirmer" destructive={destructive} onConfirm={() => run(action)} />
      ) : button}
      <Feedback result={result} />
    </>
  );
}
