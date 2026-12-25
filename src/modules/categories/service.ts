import "server-only";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { slugify } from "@/lib/slug";
import { writeAudit } from "@/modules/analytics/audit";
import { assertCan } from "@/modules/auth/assert";
import type { Actor } from "@/modules/auth/permissions";

const categorySchema = z.object({
  name: z.string().trim().min(2, "Nom trop court").max(60),
  description: z.string().trim().max(300).transform((v) => v || null),
  position: z.coerce.number().int().min(0).max(999),
  isActive: z.boolean(),
});

export type CategoryInput = z.input<typeof categorySchema>;

export function listActiveCategories() {
  return getDb().category.findMany({
    where: { isActive: true },
    orderBy: [{ position: "asc" }, { name: "asc" }],
    select: { id: true, name: true },
  });
}

export function listAllCategories(actor: Actor) {
  assertCan(actor, "categories.manage");
  return getDb().category.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }], include: { _count: { select: { articles: true } } } });
}

/** Sans `id` : création. L'URL (slug) est fixée à la création. */
export async function saveCategory(actor: Actor, input: CategoryInput, id?: string) {
  assertCan(actor, "categories.manage");
  const data = categorySchema.parse(input);
  const slug = slugify(data.name);
  if (!id && (!slug || (await getDb().category.findUnique({ where: { slug } })))) {
    throw new AppError("CONFLICT", "Cette catégorie existe déjà ou son nom est invalide");
  }
  const category = id
    ? await getDb().category.update({ where: { id: z.uuid().parse(id) }, data })
    : await getDb().category.create({ data: { ...data, slug } });
  await writeAudit({ userId: actor.id, action: id ? "category.update" : "category.create", entityType: "Category", entityId: category.id });
}

export async function deleteCategory(actor: Actor, id: string) {
  assertCan(actor, "categories.manage");
  const categoryId = z.uuid().parse(id);
  if (await getDb().article.count({ where: { categoryId } })) {
    throw new AppError("CONFLICT", "Des articles utilisent cette catégorie : désactivez-la plutôt");
  }
  await getDb().category.delete({ where: { id: categoryId } });
  await writeAudit({ userId: actor.id, action: "category.delete", entityType: "Category", entityId: categoryId });
}
