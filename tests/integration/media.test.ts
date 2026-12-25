import sharp from "sharp";
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@/lib/db";
import { createArticle } from "@/modules/articles/service";
import { transitionArticle } from "@/modules/editorial/service";
import { deleteMedia, readMedia, uploadMedia } from "@/modules/media/service";
import { createUser, resetDatabase } from "../helpers";

type User = Awaited<ReturnType<typeof createUser>>;
let author: User;
let other: User;
let chief: User;

beforeAll(async () => {
  await resetDatabase();
  [author, other, chief] = [await createUser("JOURNALIST"), await createUser("JOURNALIST"), await createUser("EDITOR_IN_CHIEF")];
});

const png = () => sharp({ create: { width: 40, height: 30, channels: 3, background: "#b5121b" } })
  .withExif({ IFD0: { Copyright: "donnee-privee" } }).png().toBuffer();
const meta = { altText: "Carré rouge", caption: "" };

describe("médias", () => {
  it("refuse tout ce qui n'est pas une image autorisée", async () => {
    for (const data of [Buffer.from("MZ exécutable"), Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>')]) {
      await expect(uploadMedia(author, { name: "photo.jpg", data }, meta)).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    }
    expect(await getDb().media.count()).toBe(0);
  });

  it("réencode sans métadonnées et reste privé jusqu'à la publication", async () => {
    const { id } = await uploadMedia(author, { name: "../../x.png", data: await png() }, meta);
    const staff = await readMedia(id, true);
    expect(staff?.mimeType).toBe("image/webp");
    expect((await sharp(staff!.body).metadata()).exif).toBeUndefined();
    expect(await readMedia(id, false)).toBeNull();
    await expect(deleteMedia(other, id)).rejects.toMatchObject({ code: "FORBIDDEN" });

    const category = await getDb().category.create({ data: { name: "Test", slug: "test" } });
    const article = await createArticle(author, {
      title: "Article illustré", excerpt: "", categoryId: category.id, tags: [], seoTitle: "", seoDescription: "",
      content: [{ type: "image", mediaId: id, alt: "Carré rouge" }],
    });
    expect(await readMedia(id, false)).toBeNull();
    await expect(deleteMedia(author, id)).rejects.toMatchObject({ code: "CONFLICT" });
    await transitionArticle(author, article.id, "submit");
    await transitionArticle(chief, article.id, "approve");
    await transitionArticle(chief, article.id, "publish");
    expect((await readMedia(id, false))?.isPublic).toBe(true);
    await transitionArticle(chief, article.id, "archive");
    expect(await readMedia(id, false)).toBeNull();
  });
});
