import "server-only";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AppError } from "./errors";

export type ActionResult<T = object> = ({ ok: true; message?: string } & Partial<T>) | { ok: false; error: string };

/** Enveloppe des Server Actions : erreurs métier lisibles, le reste masqué et journalisé. */
export async function runAction<T extends object>(work: () => Promise<(Partial<T> & { message?: string }) | void>): Promise<ActionResult<T>> {
  try {
    const result = await work();
    revalidatePath("/", "layout");
    return { ok: true, ...(result ?? {}) } as ActionResult<T>;
  } catch (error) {
    if (error instanceof AppError) return { ok: false, error: error.message };
    if (error instanceof z.ZodError) return { ok: false, error: error.issues[0]?.message ?? "Données invalides" };
    const reference = crypto.randomUUID().slice(0, 8);
    console.error(`[action] ${reference}`, error);
    return { ok: false, error: `Erreur inattendue (réf. ${reference}).` };
  }
}
