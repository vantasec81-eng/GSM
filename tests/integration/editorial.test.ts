import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/db";
import { publishDueArticles, transitionArticle } from "@/modules/editorial/service";
import { createUser, resetDatabase } from "../helpers";

type User = Awaited<ReturnType<typeof createUser>>;
let journalist: User;
let chief: User;
let categoryId: string;

beforeAll(async () => {
  await resetDatabase();
  journalist = await createUser("JOURNALIST");
  chief = await createUser("EDITOR_IN_CHIEF");
  categoryId = (await getDb().category.create({ data: { name: "Test", slug: "test" } })).id;
});

const draft = () =>
  getDb().article.create({
    data: {
      title: "Titre",
      slug: crypto.randomUUID(),
      content: [{ type: "paragraph", text: "Texte" }],
      authorId: journalist.id,
      categoryId,
    },
  });

describe("service éditorial", () => {
  it("déroule correction, approbation et publication avec traçabilité", async () => {
    const { id } = await draft();
    await transitionArticle(journalist, id, "submit");
    await expect(transitionArticle(chief, id, "requestChanges")).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    await transitionArticle(chief, id, "requestChanges", { comment: "À compléter" });
    await transitionArticle(journalist, id, "submit");
    await transitionArticle(chief, id, "approve");
    await expect(transitionArticle(journalist, id, "publish")).rejects.toMatchObject({ code: "FORBIDDEN" });
    await transitionArticle(chief, id, "publish");

    const article = await getDb().article.findUniqueOrThrow({ where: { id }, include: { reviews: true } });
    expect(article.status).toBe("PUBLISHED");
    expect(article.publishedAt).not.toBeNull();
    expect(article.reviews).toHaveLength(2);
    expect(await getDb().auditLog.count({ where: { entityId: id } })).toBe(5);
  });

  it("refuse de publier un article non approuvé", async () => {
    const { id } = await draft();
    await expect(transitionArticle(chief, id, "publish")).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("ne publie qu'une fois en cas d'appels concurrents", async () => {
    const { id } = await draft();
    await transitionArticle(journalist, id, "submit");
    await transitionArticle(chief, id, "approve");
    const results = await Promise.allSettled([
      transitionArticle(chief, id, "publish"),
      transitionArticle(chief, id, "publish"),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await getDb().auditLog.count({ where: { entityId: id, action: "article.publish" } })).toBe(1);
  });

  it("publie un article programmé à échéance, une seule fois", async () => {
    const { id } = await draft();
    await transitionArticle(journalist, id, "submit");
    await transitionArticle(chief, id, "approve");
    await expect(
      transitionArticle(chief, id, "schedule", { scheduledAt: new Date(Date.now() - 1000) }),
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    const at = new Date(Date.now() + 60_000);
    await transitionArticle(chief, id, "schedule", { scheduledAt: at });

    expect(await publishDueArticles()).toEqual({ published: 0 });
    const later = new Date(at.getTime() + 1000);
    const runs = await Promise.all([publishDueArticles(later), publishDueArticles(later)]);
    expect(runs[0].published + runs[1].published).toBe(1);
  });
});
