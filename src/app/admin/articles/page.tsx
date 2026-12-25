import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { STATUS_LABELS } from "@/components/admin/article-status-badge";
import { ArticleTable } from "@/components/admin/articles/article-table";
import { Button } from "@/components/ui/button";
import { listArticles } from "@/modules/articles/service";
import { requirePermission } from "@/modules/auth/session";
import { listActiveCategories } from "@/modules/categories/service";

export const metadata: Metadata = { title: "Articles" };

// Un paramètre invalide est ignoré.
const filtersSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  status: z.enum(["DRAFT", "SUBMITTED", "CHANGES_REQUESTED", "APPROVED", "SCHEDULED", "PUBLISHED", "ARCHIVED"]).optional().catch(undefined),
  categoryId: z.uuid().optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[]>> }) {
  const user = await requirePermission("articles.read");
  const filters = filtersSchema.parse(await searchParams);
  const [{ items, total, pages }, categories] = await Promise.all([listArticles(user, filters), listActiveCategories()]);

  const pageLink = (page: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...filters, page })) if (value) query.set(key, String(value));
    return `/admin/articles?${query}`;
  };
  const control = "h-10 rounded-md border border-neutral-300 bg-white px-3";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Articles</h1>
        <Button asChild><Link href="/admin/articles/nouveau">Nouvel article</Link></Button>
      </div>
      <form className="flex flex-wrap gap-2" role="search">
        <input name="q" type="search" aria-label="Rechercher un titre" placeholder="Rechercher un titre" defaultValue={filters.q} className={control} />
        <select name="status" aria-label="Statut" defaultValue={filters.status ?? ""} className={control}>
          <option value="">Tous les statuts</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select name="categoryId" aria-label="Catégorie" defaultValue={filters.categoryId ?? ""} className={control}>
          <option value="">Toutes les catégories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <Button type="submit" variant="outline">Filtrer</Button>
      </form>
      <ArticleTable articles={items} empty="Aucun article ne correspond." />
      <nav aria-label="Pagination" className="flex items-center justify-between text-sm">
        <p className="text-neutral-600">{total} article(s) · page {filters.page} sur {pages}</p>
        <div className="flex gap-3">
          {filters.page > 1 && <Link href={pageLink(filters.page - 1)} className="underline">Précédent</Link>}
          {filters.page < pages && <Link href={pageLink(filters.page + 1)} className="underline">Suivant</Link>}
        </div>
      </nav>
    </div>
  );
}
