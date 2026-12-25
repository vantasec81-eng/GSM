import type { Metadata } from "next";
import { ArticleTable } from "@/components/admin/articles/article-table";
import { listArticles } from "@/modules/articles/service";
import { requirePermission } from "@/modules/auth/session";

export const metadata: Metadata = { title: "Validation éditoriale" };

export default async function ReviewQueuePage() {
  const user = await requirePermission("articles.approve");
  const { items, total } = await listArticles(user, { status: "SUBMITTED" });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Validation éditoriale</h1>
      {total > items.length && <p className="text-sm text-neutral-600">{items.length} affichés sur {total}.</p>}
      <ArticleTable articles={items} empty="Aucun article en attente de validation." />
    </div>
  );
}
