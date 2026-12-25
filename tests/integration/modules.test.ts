import sharp from "sharp";
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/db";
import { createAdvertiser, createCampaign, getCampaignStats, pickAdvertisement, recordAdEvent, setCampaignStatus } from "@/modules/advertising/service";
import { recordView } from "@/modules/analytics/views";
import { createArticle } from "@/modules/articles/service";
import { listApprovedComments, moderateComment, submitComment } from "@/modules/comments/service";
import { transitionArticle } from "@/modules/editorial/service";
import { uploadMedia } from "@/modules/media/service";
import { countUnread, markRead, processOutbox } from "@/modules/notifications/service";
import { getSettings, saveSettings } from "@/modules/settings/service";
import { createUser, resetDatabase } from "../helpers";

type User = Awaited<ReturnType<typeof createUser>>;
let admin: User;
let chief: User;
let author: User;
let articleId: string;
let slug: string;

beforeAll(async () => {
  await resetDatabase();
  [admin, chief, author] = [await createUser("ADMIN"), await createUser("EDITOR_IN_CHIEF"), await createUser("JOURNALIST")];
  const category = await getDb().category.create({ data: { name: "Test", slug: "test" } });
  articleId = (await createArticle(author, {
    title: "Article commenté", excerpt: "", categoryId: category.id, tags: [], seoTitle: "", seoDescription: "",
    content: [{ type: "paragraph", text: "Texte" }],
  })).id;
  await transitionArticle(author, articleId, "submit");
  await transitionArticle(chief, articleId, "approve");
  await transitionArticle(chief, articleId, "publish");
  slug = (await getDb().article.findUniqueOrThrow({ where: { id: articleId } })).slug;
});

const base = { name: "Lecteur", email: "lecteur@example.test", content: "Très bon article", consent: true as const };
const comment = () => ({ ...base, articleId });

describe("notifications", () => {
  it("prévient les bonnes personnes et envoie chaque e-mail une seule fois", async () => {
    expect(await countUnread(chief.id)).toBe(1); // soumission
    expect(await countUnread(author.id)).toBe(2); // approbation, publication
    await markRead(chief.id);
    const theirs = await getDb().notification.findFirstOrThrow({ where: { userId: author.id } });
    await markRead(chief.id, theirs.id);
    expect(await countUnread(author.id)).toBe(2);
    const pending = await getDb().outbox.count({ where: { sentAt: null } });
    const runs = await Promise.all([processOutbox(), processOutbox()]);
    expect(runs[0].sent + runs[1].sent).toBe(pending);
  });
});

describe("commentaires", () => {
  it("reste invisible jusqu'à l'approbation et ne révèle jamais l'e-mail", async () => {
    await submitComment(comment(), "10.0.0.1");
    await submitComment(comment(), "10.0.0.1"); // doublon
    await submitComment({ ...comment(), content: "robot", website: "http://x" }, "10.0.0.2");
    expect(await getDb().comment.count()).toBe(1);
    expect(await listApprovedComments(articleId)).toEqual([]);
    const { id } = await getDb().comment.findFirstOrThrow();
    await expect(moderateComment(author, id, "APPROVED")).rejects.toMatchObject({ code: "FORBIDDEN" });
    await moderateComment(chief, id, "APPROVED");
    const visible = await listApprovedComments(articleId);
    expect(visible).toHaveLength(1);
    expect(JSON.stringify(visible)).not.toContain("lecteur@example.test");
  });

  it("classe les messages pleins de liens et limite les envois", async () => {
    await submitComment({ ...comment(), content: "http://a.sn http://b.sn http://c.sn" }, "10.0.0.3");
    expect(await getDb().comment.count({ where: { status: "SPAM" } })).toBe(1);
    for (let i = 0; i < 5; i++) await submitComment({ ...comment(), content: `message ${i}` }, "10.0.0.4");
    await expect(submitComment({ ...comment(), content: "de trop" }, "10.0.0.4")).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("respecte la fermeture des commentaires", async () => {
    await expect(saveSettings(chief, {})).rejects.toMatchObject({ code: "FORBIDDEN" });
    await saveSettings(admin, { commentsEnabled: false });
    expect((await getSettings()).commentsEnabled).toBe(false);
    await expect(saveSettings(admin, { bannerLink: "javascript:alert(1)" })).rejects.toThrow();
    await expect(saveSettings(admin, { bannerLink: "//evil.test" })).rejects.toThrow();
  });
});

describe("publicité", () => {
  it("ne diffuse que les campagnes actives et ne compte pas les répétitions", async () => {
    const image = await sharp({ create: { width: 20, height: 10, channels: 3, background: "#000" } }).png().toBuffer();
    const media = await uploadMedia(admin, { name: "pub.png", data: image }, { altText: "Publicité test", caption: "" });
    await createAdvertiser(admin, { name: "Annonceur", contactName: "", email: "", phone: "" });
    const advertiser = await getDb().advertiser.findFirstOrThrow();
    const placement = await getDb().adPlacement.create({ data: { code: "HOME_HERO", name: "Accueil" } });
    const input = {
      name: "Campagne", advertiserId: advertiser.id, creativeMediaId: media.id, destinationUrl: "https://exemple.sn",
      startsAt: new Date(Date.now() - 1000), endsAt: new Date(Date.now() + 60_000), placementIds: [placement.id],
    };
    await expect(createCampaign(chief, input)).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(createCampaign(admin, { ...input, destinationUrl: "javascript:alert(1)" })).rejects.toThrow();
    const campaign = await createCampaign(admin, input);
    expect(await pickAdvertisement("HOME_HERO")).toBeNull();
    await setCampaignStatus(admin, campaign.id, "ACTIVE");
    expect((await pickAdvertisement("HOME_HERO"))?.id).toBe(campaign.id);

    const visitor = { ip: "10.0.0.9", agent: "Mozilla/5.0" };
    expect(await recordAdEvent(campaign.id, "HOME_HERO", "IMPRESSION", visitor)).toBe(true);
    expect(await recordAdEvent(campaign.id, "HOME_HERO", "IMPRESSION", visitor)).toBe(false);
    expect(await recordAdEvent(campaign.id, "HOME_HERO", "CLICK", visitor)).toBe(true);
    expect((await getCampaignStats(admin)).get(campaign.id)).toEqual({ impressions: 1, clicks: 1 });

    await setCampaignStatus(admin, campaign.id, "COMPLETED");
    expect(await pickAdvertisement("HOME_HERO")).toBeNull();
    await expect(setCampaignStatus(admin, campaign.id, "ACTIVE")).rejects.toMatchObject({ code: "CONFLICT" });
  });
});

describe("consultations", () => {
  it("compte une fois par visiteur sans modifier la date de mise à jour", async () => {
    const before = await getDb().article.findUniqueOrThrow({ where: { id: articleId } });
    await recordView(slug, { ip: "10.1.1.1", agent: "Mozilla/5.0" });
    await recordView(slug, { ip: "10.1.1.1", agent: "Mozilla/5.0" });
    await recordView(slug, { ip: "10.1.1.2", agent: "Googlebot" });
    const after = await getDb().article.findUniqueOrThrow({ where: { id: articleId } });
    expect(after.viewCount).toBe(1);
    expect(after.updatedAt).toEqual(before.updatedAt);
  });
});
