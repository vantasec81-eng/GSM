import type { Metadata } from "next";
import { ArticleEditor } from "@/components/admin/articles/article-editor";
import { can } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/session";
import { listMedia } from "@/modules/media/service";
import { listActiveCategories } from "@/modules/categories/service";

export const metadata: Metadata = { title: "Nouvel article" };

export default async function NewArticlePage() {
  const user = await requirePermission("articles.create");
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Nouvel article</h1>
      <ArticleEditor categories={await listActiveCategories()} editable deletable={false}
        media={await listMedia(user)} canFeature={can(user.role, "articles.publish")} actions={[]} />
    </div>
  );
}
