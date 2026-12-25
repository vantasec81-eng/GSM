import "server-only";
import sharp, { type OutputInfo } from "sharp";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { deleteObject, getObject, putObject } from "@/lib/storage";
import { writeAudit } from "@/modules/analytics/audit";
import { assertCan } from "@/modules/auth/assert";
import { can, type Actor } from "@/modules/auth/permissions";
import { MAX_UPLOAD_BYTES } from "./constants";

const ALLOWED = ["jpeg", "png", "webp", "heif"];
const metaSchema = z.object({
  altText: z.string().trim().min(3, "Décrivez l'image (texte alternatif)").max(250),
  caption: z.string().trim().max(300).transform((v) => v || null),
});

/**
 * Le format est lu dans le fichier (jamais dans son nom ni son type déclaré), puis
 * l'image est réencodée : contenus cachés et métadonnées EXIF disparaissent.
 */
export async function uploadMedia(actor: Actor, file: { name: string; data: Buffer }, meta: z.input<typeof metaSchema>) {
  assertCan(actor, "media.upload");
  const { altText, caption } = metaSchema.parse(meta);
  if (file.data.length > MAX_UPLOAD_BYTES) throw new AppError("VALIDATION_ERROR", "Fichier trop volumineux (8 Mo maximum)");

  let output: { data: Buffer; info: OutputInfo };
  try {
    const source = sharp(file.data, { limitInputPixels: 50_000_000 });
    const { format } = await source.metadata();
    if (!format || !ALLOWED.includes(format)) throw new Error("format");
    output = await source
      .rotate()
      .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw new AppError("VALIDATION_ERROR", "Format non autorisé : JPEG, PNG, WebP ou AVIF uniquement");
  }

  const storageKey = `media/${crypto.randomUUID()}.webp`;
  await putObject(storageKey, output.data, "image/webp");
  try {
    const media = await getDb().media.create({
      data: {
        originalName: file.name.slice(0, 200),
        storageKey,
        mimeType: "image/webp",
        size: BigInt(output.data.length),
        width: output.info.width,
        height: output.info.height,
        altText,
        caption,
        uploadedById: actor.id,
      },
    });
    await writeAudit({ userId: actor.id, action: "media.upload", entityType: "Media", entityId: media.id });
    return { id: media.id, altText };
  } catch (error) {
    await deleteObject(storageKey);
    throw error;
  }
}

const usage = {
  _count: { select: { featuredIn: true, articleLinks: true, creativeIn: true, portraitOf: true } },
} satisfies Prisma.MediaInclude;

export async function listMedia(actor: Actor, options: { q?: string; take?: number } = {}) {
  assertCan(actor, "media.read");
  const items = await getDb().media.findMany({
    where: options.q
      ? { OR: [{ altText: { contains: options.q, mode: "insensitive" } }, { originalName: { contains: options.q, mode: "insensitive" } }] }
      : {},
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: options.take ?? 60,
    include: usage,
  });
  return items.map((m) => ({
    id: m.id,
    altText: m.altText ?? "",
    caption: m.caption ?? "",
    originalName: m.originalName,
    uses: Object.values(m._count).reduce((a, b) => a + b, 0),
    editable: m.uploadedById === actor.id || can(actor.role, "media.manage"),
  }));
}

async function findEditable(actor: Actor, id: string) {
  assertCan(actor, "media.read");
  const media = await getDb().media.findUnique({ where: { id: z.uuid().parse(id) }, include: usage });
  if (!media) throw new AppError("NOT_FOUND", "Média introuvable");
  if (media.uploadedById !== actor.id && !can(actor.role, "media.manage")) throw new AppError("FORBIDDEN", "Action non autorisée");
  return media;
}

export async function updateMedia(actor: Actor, id: string, meta: z.input<typeof metaSchema>) {
  const media = await findEditable(actor, id);
  await getDb().media.update({ where: { id: media.id }, data: metaSchema.parse(meta) });
}

export async function deleteMedia(actor: Actor, id: string) {
  const media = await findEditable(actor, id);
  if (Object.values(media._count).some((n) => n > 0)) throw new AppError("CONFLICT", "Ce média est utilisé : retirez-le d'abord");
  await getDb().media.delete({ where: { id: media.id } });
  await deleteObject(media.storageKey);
  await writeAudit({ userId: actor.id, action: "media.delete", entityType: "Media", entityId: media.id });
}

/**
 * Lecture d'un fichier. Sans session, seules les images réellement publiques sont servies :
 * article publié, publicité en cours ou photo d'un profil public.
 */
export async function readMedia(id: string, isStaff: boolean) {
  if (!z.uuid().safeParse(id).success) return null;
  const now = new Date();
  const article = { status: "PUBLISHED" as const, deletedAt: null, publishedAt: { lte: now } };
  const isPublic = await getDb().media.findFirst({
    where: {
      id,
      OR: [
        { featuredIn: { some: article } },
        { articleLinks: { some: { article } } },
        { creativeIn: { some: { status: "ACTIVE", startsAt: { lte: now }, endsAt: { gt: now } } } },
        { portraitOf: { some: { isPublic: true, user: { status: "ACTIVE" } } } },
      ],
    },
  });
  const media = isPublic ?? (isStaff ? await getDb().media.findUnique({ where: { id } }) : null);
  if (!media) return null;
  return { body: await getObject(media.storageKey), mimeType: media.mimeType, isPublic: Boolean(isPublic) };
}
