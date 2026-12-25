import "server-only";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { fingerprint } from "@/lib/security/visitor";
import { writeAudit } from "@/modules/analytics/audit";
import { assertCan } from "@/modules/auth/assert";
import type { Actor } from "@/modules/auth/permissions";

const optional = z.string().trim().max(200).transform((v) => v || null);
const advertiserSchema = z.object({
  name: z.string().trim().min(2, "Nom trop court").max(100),
  contactName: optional,
  email: z.union([z.literal(""), z.email("E-mail invalide")]).transform((v) => v || null),
  phone: optional,
});

const campaignSchema = z
  .object({
    name: z.string().trim().min(2, "Nom trop court").max(100),
    advertiserId: z.uuid("Choisissez un annonceur"),
    creativeMediaId: z.uuid("Choisissez une image publicitaire"),
    destinationUrl: z.url({ protocol: /^https?$/, message: "Adresse web invalide" }).max(500),
    startsAt: z.coerce.date("Date de début invalide"),
    endsAt: z.coerce.date("Date de fin invalide"),
    placementIds: z.array(z.uuid()).min(1, "Choisissez au moins un emplacement"),
  })
  .refine((c) => c.endsAt > c.startsAt, "La fin doit être postérieure au début");

export async function getAdvertisingData(actor: Actor) {
  assertCan(actor, "advertising.manage");
  const db = getDb();
  const [advertisers, placements, campaigns] = await Promise.all([
    db.advertiser.findMany({ orderBy: { name: "asc" } }),
    db.adPlacement.findMany({ orderBy: { code: "asc" } }),
    db.adCampaign.findMany({ orderBy: { createdAt: "desc" }, include: { advertiser: true, placements: { include: { placement: true } } } }),
  ]);
  return { advertisers, placements, campaigns };
}

export async function createAdvertiser(actor: Actor, input: z.input<typeof advertiserSchema>) {
  assertCan(actor, "advertising.manage");
  const advertiser = await getDb().advertiser.create({ data: advertiserSchema.parse(input) });
  await writeAudit({ userId: actor.id, action: "advertiser.create", entityType: "Advertiser", entityId: advertiser.id });
}

export async function createCampaign(actor: Actor, input: z.input<typeof campaignSchema>) {
  assertCan(actor, "advertising.manage");
  const { placementIds, ...data } = campaignSchema.parse(input);
  const campaign = await getDb().adCampaign.create({
    data: { ...data, placements: { create: placementIds.map((placementId) => ({ placementId })) } },
  });
  await writeAudit({ userId: actor.id, action: "campaign.create", entityType: "AdCampaign", entityId: campaign.id });
  return campaign;
}

const statusSchema = z.enum(["ACTIVE", "PAUSED", "COMPLETED"]);

export async function setCampaignStatus(actor: Actor, id: string, status: string) {
  assertCan(actor, "advertising.manage");
  const next = statusSchema.parse(status);
  // Une campagne terminée ne se rouvre pas.
  const { count } = await getDb().adCampaign.updateMany({ where: { id: z.uuid().parse(id), status: { not: "COMPLETED" } }, data: { status: next } });
  if (!count) throw new AppError("CONFLICT", "Cette campagne ne peut plus changer de statut");
  await writeAudit({ userId: actor.id, action: `campaign.${next.toLowerCase()}`, entityType: "AdCampaign", entityId: id });
}

export async function getCampaignStats(actor: Actor, from?: Date, to?: Date) {
  assertCan(actor, "advertising.manage");
  const groups = await getDb().adEvent.groupBy({
    by: ["campaignId", "eventType"],
    where: { createdAt: { gte: from, lte: to } },
    _count: true,
  });
  const stats = new Map<string, { impressions: number; clicks: number }>();
  for (const g of groups) {
    const entry = stats.get(g.campaignId) ?? { impressions: 0, clicks: 0 };
    entry[g.eventType === "CLICK" ? "clicks" : "impressions"] = g._count;
    stats.set(g.campaignId, entry);
  }
  return stats;
}

export const ctr = (impressions: number, clicks: number) => (impressions ? (clicks / impressions) * 100 : 0);

const running = (now: Date) => ({ status: "ACTIVE" as const, startsAt: { lte: now }, endsAt: { gt: now }, creativeMediaId: { not: null } });

/** Une campagne éligible, tirée au hasard, pour un emplacement actif. */
export async function pickAdvertisement(code: string) {
  const ads = await getDb().adCampaign.findMany({
    where: { ...running(new Date()), placements: { some: { placement: { code, isActive: true } } } },
    select: { id: true, destinationUrl: true, creative: { select: { id: true, altText: true, width: true, height: true } }, advertiser: { select: { name: true } } },
  });
  return ads[Math.floor(Math.random() * ads.length)] ?? null;
}

/** Enregistre un affichage ou un clic, en limitant les répétitions d'un même visiteur. */
export async function recordAdEvent(campaignId: string, placementCode: string, type: "IMPRESSION" | "CLICK", visitor: { ip: string; agent: string }) {
  if (!z.uuid().safeParse(campaignId).success || /bot|crawl|spider|headless/i.test(visitor.agent)) return false;
  const db = getDb();
  const link = await db.adCampaignPlacement.findFirst({
    where: { campaignId, placement: { code: placementCode, isActive: true }, campaign: running(new Date()) },
    select: { placementId: true },
  });
  if (!link) return false;
  const visitorHash = fingerprint("ad", visitor.ip, visitor.agent, new Date().toISOString().slice(0, 10));
  const window = type === "IMPRESSION" ? 30 * 60_000 : 60_000;
  if (!(await consumeRateLimit(`ad-${type}`, `${visitorHash}:${campaignId}:${link.placementId}`, 1, window))) return false;
  await db.adEvent.create({ data: { campaignId, placementId: link.placementId, eventType: type, visitorHash } });
  return true;
}
