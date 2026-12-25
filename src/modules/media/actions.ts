"use server";

import { runAction } from "@/lib/actions";
import { requireUser } from "@/modules/auth/session";
import { deleteMedia, updateMedia } from "./service";

export async function updateMediaAction(id: string, data: FormData) {
  const actor = await requireUser();
  return runAction(async () => {
    await updateMedia(actor, id, { altText: String(data.get("altText")), caption: String(data.get("caption") ?? "") });
    return { message: "Média mis à jour." };
  });
}

export async function deleteMediaAction(id: string) {
  const actor = await requireUser();
  return runAction(async () => {
    await deleteMedia(actor, id);
    return { message: "Média supprimé." };
  });
}
