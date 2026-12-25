import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleStatusBadge } from "@/components/admin/article-status-badge";
import { ArticleEditor } from "@/components/admin/articles/article-editor";
import { formatDateTime } from "@/lib/format";
import { parseContent } from "@/modules/articles/content";
import { canDelete, getArticle } from "@/modules/articles/service";
import { can, canEditArticle } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/session";
import { listMedia } from "@/modules/media/service";
import { listActiveCategories } from "@/modules/categories/service";
import { checkTransition, TRANSITIONS, type EditorialAction } from "@/modules/editorial/workflow";

export const metadata: Metadata = { title: "Article" };

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("articles.read");
  const article = await getArticle(user, (await params).id);
  if (!article) notFound();

  const actions = (Object.keys(TRANSITIONS) as EditorialAction[]).filter((a) => checkTransition(user, article, a).ok);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold break-words">{article.title}</h1>
        <ArticleStatusBadge status={article.status} />
        <Link href={`/admin/articles/${article.id}/apercu`} className="text-sm text-brand-500 underline">Prévisualiser</Link>
      </div>
      <p className="text-sm text-neutral-600">
        Par {article.author.name}
        {article.scheduledAt && ` · programmé le ${formatDateTime(article.scheduledAt)}`}
        {article.publishedAt && ` · publié le ${formatDateTime(article.publishedAt)}`}
      </p>
      {article.reviews.length > 0 && (
        <section className="rounded-lg border border-neutral-200 bg-white p-4">
          <h2 className="font-bold">Retours éditoriaux</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {article.reviews.map((r) => (
              <li key={r.id}>
                <span className="font-semibold">{r.decision === "APPROVED" ? "Approuvé" : "Corrections demandées"}</span>
                {" "}par {r.reviewer.name}, le {formatDateTime(r.createdAt)}
                {r.comment && <p className="whitespace-pre-line text-neutral-700">{r.comment}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
      <ArticleEditor
        // Recharge le formulaire après chaque enregistrement ou transition.
        key={article.updatedAt.toISOString()}
        categories={await listActiveCategories()}
        media={await listMedia(user, { take: 200 })}
        editable={article.status !== "ARCHIVED" && canEditArticle(user, article)}
        deletable={canDelete(user, article)}
        canFeature={can(user.role, "articles.publish")}
        actions={actions}
        article={{
          id: article.id,
          updatedAt: article.updatedAt.toISOString(),
          title: article.title,
          excerpt: article.excerpt ?? "",
          categoryId: article.categoryId,
          content: parseContent(article.content),
          tags: article.tags.map((t) => t.tag.name),
          seoTitle: article.seoTitle ?? "",
          seoDescription: article.seoDescription ?? "",
          isFeatured: article.isFeatured,
          featuredImageId: article.featuredImageId ?? "",
        }}
      />
    </div>
  );
}
