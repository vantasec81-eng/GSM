import type { Metadata } from "next";
import { ActionButton, ActionForm } from "@/components/admin/action-form";
import { control, panel } from "@/components/ui/controls";
import { requirePermission } from "@/modules/auth/session";
import { deleteCategoryAction, saveCategoryAction } from "@/modules/categories/actions";
import { listAllCategories } from "@/modules/categories/service";

export const metadata: Metadata = { title: "Catégories" };

type Values = { name: string; description: string | null; position: number; isActive: boolean };

function Fields({ value }: { value?: Values }) {
  return (
    <>
      <input name="name" aria-label="Nom" placeholder="Nom" defaultValue={value?.name} required maxLength={60} className={control} />
      <input name="description" aria-label="Description" placeholder="Description" defaultValue={value?.description ?? ""} maxLength={300} className={`${control} min-w-0 flex-1`} />
      <input name="position" type="number" aria-label="Ordre" defaultValue={value?.position ?? 0} min={0} max={999} className={`${control} w-20`} />
      <label className="flex h-10 items-center gap-2 text-sm">
        <input name="isActive" type="checkbox" defaultChecked={value?.isActive ?? true} /> Active
      </label>
    </>
  );
}

export default async function CategoriesPage() {
  const user = await requirePermission("categories.manage");
  const categories = await listAllCategories(user);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Catégories</h1>
      <section className={panel}>
        <h2 className="mb-3 font-bold">Nouvelle catégorie</h2>
        <ActionForm action={saveCategoryAction.bind(null, null)} submitLabel="Créer" resetOnSuccess><Fields /></ActionForm>
      </section>
      {categories.map((category) => (
        <section key={category.id} className={panel} aria-label={category.name}>
          <ActionForm action={saveCategoryAction.bind(null, category.id)} submitLabel="Enregistrer"><Fields value={category} /></ActionForm>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-neutral-600">
            /categorie/{category.slug} · {category._count.articles} article(s)
            {category._count.articles === 0 && (
              <ActionButton destructive label="Supprimer" confirm="Cette catégorie sera supprimée définitivement." action={deleteCategoryAction.bind(null, category.id)} />
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
