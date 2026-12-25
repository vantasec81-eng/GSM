import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/slug";
import { contentSchema, parseContent, parseInline, youtubeId, withoutImage, type Block } from "@/modules/articles/content";

describe("contenu éditorial", () => {
  it("refuse les types et champs inconnus", () => {
    expect(contentSchema.safeParse([{ type: "html", html: "<script>" }]).success).toBe(false);
    expect(contentSchema.safeParse([{ type: "paragraph", text: "ok", onclick: "x" }]).success).toBe(false);
    expect(parseContent([{ type: "html" }, { type: "paragraph", text: "ok" }])).toEqual([{ type: "paragraph", text: "ok" }]);
  });

  it("n'accepte que YouTube en HTTPS", () => {
    expect(youtubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    for (const url of ["http://youtu.be/dQw4w9WgXcQ", "https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ", "javascript:alert(1)"]) {
      expect(youtubeId(url)).toBeNull();
    }
  });

  it("ne crée jamais de lien vers un schéma dangereux", () => {
    for (const href of ["javascript:alert", "data:text/html,x", "//evil.test"]) {
      expect(parseInline(`[clic](${href})`).some((p) => p.type === "link")).toBe(false);
    }
    expect(parseInline("a **b** [c](https://d.sn)").map((p) => p.type)).toEqual(["text", "bold", "text", "link"]);
  });

  it("produit des URL lisibles en français", () => {
    expect(slugify("L'Économie : œuvre à Thiès !")).toBe("l-economie-oeuvre-a-thies");
  });
});

describe("image principale répétée dans le texte", () => {
  it("n'est affichée qu'une fois, les autres images restent", () => {
    const blocks: Block[] = [
      { type: "image", mediaId: "a", alt: "" },
      { type: "paragraph", text: "Texte" },
      { type: "image", mediaId: "b", alt: "" },
    ];
    expect(withoutImage(blocks, "a")).toEqual(blocks.slice(1));
    expect(withoutImage(blocks, null)).toEqual(blocks);
  });
});
