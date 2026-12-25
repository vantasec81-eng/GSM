"use server";

import { runAction } from "@/lib/actions";
import { requireUser } from "@/modules/auth/session";
import { settingsSchema } from "./definitions";
import { saveSettings } from "./service";

export async function saveSettingsAction(data: FormData) {
  const actor = await requireUser();
  return runAction(async () => {
    await saveSettings(actor, Object.fromEntries(
      Object.keys(settingsSchema.shape).map((key) => [key, key === "commentsEnabled" ? data.get(key) === "on" : String(data.get(key) ?? "")]),
    ));
    return { message: "Paramètres enregistrés." };
  });
}
