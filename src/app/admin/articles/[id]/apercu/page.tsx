import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleContent } from "@/components/shared/article-content";
import { parseContent, withoutImage } from "@/modules/articles/content";
import { getArticle } from "@/modules/articles/service";
import { requirePermission } from "@/modules/auth/session";

export const metadata: Metadata = { title: "Aperçu" };

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("articles.read");
  const article = await getArticle(user, (await params).id);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-2xl rounded-lg bg-white p-4 md:p-8">
      <Link href={`/admin/articles/${article.id}`} className="text-sm text-brand-500 underline">← Retour à l&apos;article</Link>
      <p className="mt-6 text-sm font-semibold text-brand-500">{article.category.name}</p>
      <h1 className="mt-2 text-4xl font-extrabold break-words">{article.title}</h1>
      {article.excerpt && <p className="mt-4 text-xl text-neutral-600">{article.excerpt}</p>}
      <p className="mt-4 mb-8 text-sm text-neutral-600">Par {article.author.name}</p>
      {article.featuredImageId && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/media/${article.featuredImageId}`} alt="" className="mb-8 w-full rounded-lg" />
      )}
      <ArticleContent blocks={withoutImage(parseContent(article.content), article.featuredImageId)} />
    </article>
  );
}
