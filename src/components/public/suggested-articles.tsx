/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ArticleCardData } from "@/modules/articles/public";
import { mediaUrl } from "@/modules/media/constants";

export function SuggestedArticles({ title, articles }: { title: string; articles: ArticleCardData[] }) {
  if (!articles.length) return null;
  return (
    <section aria-labelledby="suggestions" className="border-t-4 border-neutral-900">
      <h2 id="suggestions" className="inline-block bg-brand-500 px-4 py-2 text-base font-extrabold tracking-wide text-white uppercase">{title}</h2>
      <ol className="divide-y divide-neutral-200">
        {articles.map((article, i) => (
          <li key={article.id}>
            <Link href={`/article/${article.slug}`} className="group flex items-start gap-3 py-4">
              <span aria-hidden className="w-6 shrink-0 font-heading text-2xl font-extrabold text-brand-500">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-neutral-600 uppercase">{article.category.name}</span>
                <span className="mt-1 line-clamp-3 font-semibold break-words transition-colors group-hover:text-brand-500">{article.title}</span>
              </span>
              {article.featuredImage && (
                <img src={mediaUrl(article.featuredImage.id)} alt="" loading="lazy" className="size-16 shrink-0 rounded-md object-cover" />
              )}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
