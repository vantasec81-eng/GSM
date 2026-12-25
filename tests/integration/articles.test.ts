import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/db";
import type { ArticleInput } from "@/modules/articles/schema";
import { createArticle, deleteArticle, getArticle, listArticles, updateArticle } from "@/modules/articles/service";
import { transitionArticle } from "@/modules/editorial/service";
import { createUser, resetDatabase } from "../helpers";

type User = Awaited<ReturnType<typeof createUser>>;
let author: User;
let other: User;
let chief: User;
let input: ArticleInput;

beforeAll(async () => {
  await resetDatabase();
  [author, other, chief] = [await createUser("JOURNALIST"), await createUser("JOURNALIST"), await createUser("EDITOR_IN_CHIEF")];
  const category = await getDb().category.create({ data: { name: "Test", slug: "test" } });
  input = {
    title: "Un titre d'article", excerpt: "", categoryId: category.id, tags: ["Dakar", "dakar"],
    content: [{ type: "paragraph", text: "Texte" }], seoTitle: "", seoDescription: "", isFeatured: true,
  };
});

describe("service articles", () => {
  it("crée un brouillon avec révision, tags dédoublonnés et sans mise à la une pour un journaliste", async () => {
    const { id } = await createArticle(author, input);
    const article = await getDb().article.findUniqueOrThrow({ where: { id }, include: { tags: true, revisions: true } });
    expect(article).toMatchObject({ status: "DRAFT", authorId: author.id, isFeatured: false });
    expect(article.tags).toHaveLength(1);
    expect(article.revisions).toHaveLength(1);
    const second = await createArticle(author, input);
    expect((await getDb().article.findUniqueOrThrow({ where: { id: second.id } })).slug).not.toBe(article.slug);
  });

  it("cache les articles d'autrui à un journaliste", async () => {
    const { id, updatedAt } = await createArticle(author, input);
    expect(await getArticle(other, id)).toBeNull();
    expect((await listArticles(other, {})).total).toBe(0);
    await expect(updateArticle(other, id, input, updatedAt)).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(deleteArticle(other, id)).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(await getArticle(chief, id)).not.toBeNull();
  });

  it("refuse d'écraser une version plus récente, y compris à l'approbation", async () => {
    const { id, updatedAt } = await createArticle(author, input);
    const saved = await updateArticle(author, id, { ...input, title: "Titre corrigé" }, updatedAt);
    await expect(updateArticle(author, id, input, updatedAt)).rejects.toMatchObject({ code: "CONFLICT" });
    await transitionArticle(author, id, "submit");
    await expect(updateArticle(author, id, input, saved.updatedAt)).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(transitionArticle(chief, id, "approve", { expectedUpdatedAt: saved.updatedAt })).rejects.toMatchObject({ code: "CONFLICT" });
    expect(await getDb().articleRevision.count({ where: { articleId: id } })).toBe(2);
  });

  it("garde l'URL stable et interdit la suppression après publication", async () => {
    const { id } = await createArticle(author, input);
    await transitionArticle(author, id, "submit");
    await transitionArticle(chief, id, "approve");
    await transitionArticle(chief, id, "publish");
    const before = await getDb().article.findUniqueOrThrow({ where: { id } });
    await expect(updateArticle(chief, id, { ...input, content: [] }, before.updatedAt)).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    await updateArticle(chief, id, { ...input, title: "Nouveau titre publié" }, before.updatedAt);
    expect((await getDb().article.findUniqueOrThrow({ where: { id } })).slug).toBe(before.slug);
    await expect(deleteArticle(chief, id)).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
