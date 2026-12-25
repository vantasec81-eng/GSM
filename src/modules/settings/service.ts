import "server-only";
import { cache } from "react";
import { getDb } from "@/lib/db";
import { writeAudit } from "@/modules/analytics/audit";
import { assertCan } from "@/modules/auth/assert";
import type { Actor } from "@/modules/auth/permissions";
import { settingsSchema, type Settings } from "./definitions";

export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await getDb().siteSetting.findMany();
  const shape = settingsSchema.shape;
  // Une valeur stockée devenue invalide retombe sur la valeur par défaut.
  return Object.fromEntries(
    Object.entries(shape).map(([key, schema]) => {
      const parsed = schema.safeParse(rows.find((r) => r.key === key)?.value);
      return [key, parsed.success ? parsed.data : schema.parse(undefined)];
    }),
  ) as Settings;
});

export async function getSetting<K extends keyof Settings>(key: K): Promise<Settings[K]> {
  return (await getSettings())[key];
}

export async function saveSettings(actor: Actor, input: Partial<Record<keyof Settings, unknown>>) {
  assertCan(actor, "settings.manage");
  const data = settingsSchema.parse(input);
  await getDb().$transaction(async (tx) => {
    for (const [key, value] of Object.entries(data)) {
      await tx.siteSetting.upsert({ where: { key }, update: { value, updatedById: actor.id }, create: { key, value, updatedById: actor.id } });
    }
    await writeAudit({ userId: actor.id, action: "settings.update", entityType: "SiteSetting" }, tx);
  });
}
