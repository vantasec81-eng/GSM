import { z } from "zod";
import { contentSchema } from "./content";

const optionalText = (max: number) =>
  z.string().trim().max(max).transform((v) => v || null);

export const articleInputSchema = z.object({
  title: z.string().trim().min(5, "Le titre doit compter au moins 5 caractères").max(180),
  excerpt: optionalText(500),
  categoryId: z.uuid("Choisissez une catégorie"),
  content: contentSchema,
  tags: z.array(z.string().trim().min(2).max(50)).max(20),
  seoTitle: optionalText(70),
  seoDescription: optionalText(170),
  isFeatured: z.boolean().default(false),
  featuredImageId: z.uuid().nullable().default(null),
});

export type ArticleInput = z.input<typeof articleInputSchema>;
