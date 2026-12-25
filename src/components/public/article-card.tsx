/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { mediaUrl } from "@/modules/media/constants";
import type { ArticleCardData } from "@/modules/articles/public";

export function ArticleCard({ article, featured = false }: { article: ArticleCardData; featured?: boolean }) {
  const Title = featured ? "h2" : "h3";
  const image = article.featuredImage;
  return (
    <article className={cn("group overflow-hidden rounded-lg", featured
      ? cn("on-dark border-b-8 border-brand-500 bg-neutral-900 text-white", image && "lg:grid lg:grid-cols-[3fr_2fr]")
      : "border border-neutral-200 border-b-4 border-b-neutral-900 bg-white transition-colors hover:border-b-brand-500")}>
      {image && (
        <Link href={`/article/${article.slug}`} tabIndex={-1} aria-hidden className="block">
          <img src={mediaUrl(image.id)} alt="" loading={featured ? "eager" : "lazy"}
            className={cn("aspect-video w-full object-cover", featured && "lg:aspect-auto lg:h-full lg:min-h-[400px]")} />
        </Link>
      )}
      <div className={featured ? "flex flex-col justify-center p-6 lg:p-8" : "p-4"}>
        <Link href={`/categorie/${article.category.slug}`} className="inline-block self-start bg-brand-500 px-2 py-1 text-xs font-bold tracking-wide text-white uppercase hover:bg-brand-700">
          {article.category.name}
        </Link>
        <Title className={featured ? "mt-4 text-2xl font-extrabold md:text-3xl" : "mt-3 text-xl font-bold"}>
          <Link href={`/article/${article.slug}`} className={cn("break-words", featured ? "hover:text-brand-200" : "group-hover:text-brand-500")}>{article.title}</Link>
        </Title>
        {article.excerpt && <p className={featured ? "mt-4 text-neutral-300" : "mt-2 line-clamp-3 text-sm text-neutral-600"}>{article.excerpt}</p>}
        <p className={cn("mt-3 text-xs", featured ? "text-neutral-300" : "text-neutral-600")}>
          {article.publishedAt && <time dateTime={article.publishedAt.toISOString()}>{formatDate(article.publishedAt)}</time>} · {article.author.name}
        </p>
      </div>
    </article>
  );
}

export function ArticleGrid({ articles }: { articles: ArticleCardData[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((article) => <ArticleCard key={article.id} article={article} />)}
    </div>
  );
}
