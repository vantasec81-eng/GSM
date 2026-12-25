"use server";

import { runAction } from "@/lib/actions";
import { requireUser } from "@/modules/auth/session";
import { deleteCategory, saveCategory } from "./service";

export async function saveCategoryAction(id: string | null, data: FormData) {
  const actor = await requireUser();
  return runAction(async () => {
    await saveCategory(actor, {
      name: String(data.get("name")),
      description: String(data.get("description") ?? ""),
      position: String(data.get("position")),
      isActive: data.get("isActive") === "on",
    }, id ?? undefined);
    return { message: "Catégorie enregistrée." };
  });
}

export async function deleteCategoryAction(id: string) {
  const actor = await requireUser();
  return runAction(async () => {
    await deleteCategory(actor, id);
    return { message: "Catégorie supprimée." };
  });
}
