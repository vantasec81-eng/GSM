"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AppError } from "@/lib/errors";
import { requireUser } from "@/modules/auth/session";
import { transitionArticle } from "@/modules/editorial/service";
import { TRANSITIONS, type EditorialAction } from "@/modules/editorial/workflow";
import type { ArticleInput } from "./schema";
import { createArticle, deleteArticle, updateArticle } from "./service";

export type ActionResult = { ok: true; id?: string; updatedAt?: string } | { ok: false; error: string };

// Les Server Actions sont des points d'entrée publics : session vérifiée à chaque appel,
// permissions et validation dans les services.
async function run(work: () => Promise<{ id?: string; updatedAt?: Date } | void>): Promise<ActionResult> {
  try {
    const result = await work();
    revalidatePath("/admin", "layout");
    return { ok: true, id: result?.id, updatedAt: result?.updatedAt?.toISOString() };
  } catch (error) {
    if (error instanceof AppError) return { ok: false, error: error.message };
    const correlationId = crypto.randomUUID();
    console.error(`[articles] ${correlationId}`, error);
    return { ok: false, error: `Erreur inattendue (réf. ${correlationId.slice(0, 8)}).` };
  }
}

function toDate(value: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new AppError("VALIDATION_ERROR", "Date invalide");
  return date;
}

export async function saveArticleAction(input: ArticleInput, version?: { id: string; updatedAt: string }) {
  const actor = await requireUser();
  return run(() =>
    version ? updateArticle(actor, version.id, input, toDate(version.updatedAt)) : createArticle(actor, input),
  );
}

const actionSchema = z.enum(Object.keys(TRANSITIONS) as [EditorialAction, ...EditorialAction[]]);

export async function transitionArticleAction(
  id: string,
  action: EditorialAction,
  options: { updatedAt: string; comment?: string; scheduledAt?: string },
) {
  const actor = await requireUser();
  return run(async () => {
    const parsed = actionSchema.safeParse(action);
    if (!parsed.success) throw new AppError("VALIDATION_ERROR", "Action inconnue");
    await transitionArticle(actor, id, parsed.data, {
      comment: options.comment,
      scheduledAt: options.scheduledAt ? toDate(options.scheduledAt) : undefined,
      expectedUpdatedAt: toDate(options.updatedAt),
    });
  });
}

export async function deleteArticleAction(id: string) {
  const actor = await requireUser();
  return run(() => deleteArticle(actor, id));
}
