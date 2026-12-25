import "server-only";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { slugify } from "@/lib/slug";
import { writeAudit } from "@/modules/analytics/audit";

const profileSchema = z.object({
  biography: z.string().trim().max(1000).transform((v) => v || null),
  photoMediaId: z.uuid().nullable(),
  isPublic: z.boolean(),
});

export function getOwnProfile(userId: string) {
  return getDb().journalistProfile.findUnique({ where: { userId } });
}

/** Chacun ne modifie que son propre profil. */
export async function saveOwnProfile(user: { id: string; name: string }, input: z.input<typeof profileSchema>) {
  const data = profileSchema.parse(input);
  const db = getDb();
  if (data.photoMediaId && !(await db.media.findUnique({ where: { id: data.photoMediaId } }))) {
    throw new AppError("VALIDATION_ERROR", "Image introuvable");
  }
  const base = slugify(user.name) || "journaliste";
  const taken = await db.journalistProfile.findFirst({ where: { slug: base, userId: { not: user.id } } });
  await db.journalistProfile.upsert({
    where: { userId: user.id },
    update: data,
    create: { ...data, userId: user.id, slug: taken ? `${base}-${user.id.slice(0, 8)}` : base },
  });
  await writeAudit({ userId: user.id, action: "profile.update", entityType: "User", entityId: user.id });
}

const visible = { isPublic: true, user: { status: "ACTIVE" as const } };
const publicSelect = { slug: true, biography: true, photoMediaId: true, userId: true, user: { select: { name: true } } };

export function listPublicProfiles() {
  return getDb().journalistProfile.findMany({ where: visible, orderBy: { user: { name: "asc" } }, select: publicSelect });
}

export function getPublicProfile(slug: string) {
  return getDb().journalistProfile.findFirst({ where: { ...visible, slug }, select: publicSelect });
}
