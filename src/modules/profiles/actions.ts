"use server";

import { runAction } from "@/lib/actions";
import { requireUser } from "@/modules/auth/session";
import { saveOwnProfile } from "./service";

export async function saveProfileAction(data: FormData) {
  const user = await requireUser();
  return runAction(async () => {
    await saveOwnProfile(user, {
      biography: String(data.get("biography") ?? ""),
      photoMediaId: String(data.get("photoMediaId") ?? "") || null,
      isPublic: data.get("isPublic") === "on",
    });
    return { message: "Profil enregistré." };
  });
}
