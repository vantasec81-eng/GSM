import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleGrid } from "@/components/public/article-card";
import { ReadingProgress } from "@/components/public/reading-progress";
import { AdSlot } from "@/components/public/ad-slot";
import { SuggestedArticles } from "@/components/public/suggested-articles";
import { CommentSection } from "@/components/public/comment-section";
import { SectionTitle } from "@/components/public/section-title";
import { ViewTracker } from "@/components/public/view-tracker";
import { ShareButtons } from "@/components/public/share-buttons";
import { ArticleContent } from "@/components/shared/article-content";
import { getSiteUrl } from "@/config/env";
import { formatDate } from "@/lib/format";
import { mediaUrl } from "@/modules/media/constants";
import { getSetting } from "@/modules/settings/service";
import { parseContent, withoutImage } from "@/modules/articles/content";
import { getPublishedArticle, listRelatedArticles, listSuggestedArticles } from "@/modules/articles/public";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getPublishedArticle((await params).slug);
  if (!article) return {};
  const title = article.seoTitle ?? article.title;
  const description = article.seoDescription ?? article.excerpt ?? undefined;
  const url = `/article/${article.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article", title, description, url, siteName: "GSM", locale: "fr_SN",
      publishedTime: article.publishedAt?.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      authors: [article.author.name],
      section: article.category.name,
      images: article.featuredImage ? [mediaUrl(article.featuredImage.id)] : undefined,
    },
    twitter: { card: article.featuredImage ? "summary_large_image" : "summary", title, description },
  };
}

export default async function PublicArticlePage({ params }: Props) {
  const article = await getPublishedArticle((await params).slug);
  if (!article) notFound();
  const [related, suggested] = await Promise.all([
    listRelatedArticles(article.category.slug, article.id),
    listSuggestedArticles(article.id),
  ]);
  const url = `${getSiteUrl()}/article/${article.slug}`;
  const commentsEnabled = await getSetting("commentsEnabled");
  const profile = article.author.journalistProfile;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    image: article.featuredImage ? [`${getSiteUrl()}${mediaUrl(article.featuredImage.id)}`] : undefined,
    description: article.excerpt ?? undefined,
    datePublished: article.publishedAt?.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    author: { "@type": "Person", name: article.author.name },
    publisher: { "@type": "Organization", name: "Groupe Safen Médias" },
    mainEntityOfPage: url,
  };

  return (
    <>
      <script
        type="application/ld+json"
        // « < » échappé : un titre ne peut pas fermer la balise script.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <ViewTracker slug={article.slug} />
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
      <article className="mx-auto w-full max-w-2xl min-w-0">
        <ReadingProgress />
        <AdSlot placement="ARTICLE_TOP" />
        <nav aria-label="Fil d'Ariane" className="text-sm font-bold text-brand-500 uppercase">
          <Link href="/" className="underline">Accueil</Link> /{" "}
          <Link href={`/categorie/${article.category.slug}`} className="underline">{article.category.name}</Link>
        </nav>
        <h1 className="mt-4 animate-rise text-3xl leading-tight font-extrabold break-words md:text-4xl">{article.title}</h1>
        {article.excerpt && <p className="mt-4 border-l-4 border-brand-500 pl-4 text-lg text-neutral-700 sm:text-xl">{article.excerpt}</p>}
        <p className="mt-4 mb-8 border-b-4 border-neutral-900 pb-4 text-sm text-neutral-600">
          Par {profile?.isPublic
            ? <Link href={`/journaliste/${profile.slug}`} className="font-semibold text-neutral-900 underline">{article.author.name}</Link>
            : <span className="font-semibold text-neutral-900">{article.author.name}</span>}
          {article.publishedAt && <> · <time dateTime={article.publishedAt.toISOString()}>{formatDate(article.publishedAt)}</time></>}
        </p>
        {article.featuredImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mediaUrl(article.featuredImage.id)} alt={article.featuredImage.altText ?? ""} className="mb-8 h-auto w-full rounded-lg shadow-md"
            width={article.featuredImage.width ?? undefined} height={article.featuredImage.height ?? undefined} />
        )}
        <ArticleContent blocks={withoutImage(parseContent(article.content), article.featuredImage?.id)} />
        <div className="mt-10 space-y-4 border-t border-neutral-200 pt-6">
          <ShareButtons url={url} title={article.title} />
          {article.tags.length > 0 && (
            <ul aria-label="Tags" className="flex flex-wrap gap-2">
              {article.tags.map(({ tag }) => (
                <li key={tag.slug}>
                  <Link href={`/recherche?q=${encodeURIComponent(tag.name)}`} className="inline-block rounded-full bg-neutral-100 px-3 py-1 text-sm hover:bg-neutral-200">
                    {tag.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <AdSlot placement="ARTICLE_BOTTOM" />
        {commentsEnabled && <CommentSection articleId={article.id} />}
      </article>
      <aside aria-label="À lire également" className="mx-auto mt-10 w-full max-w-2xl lg:mt-0">
        <div className="lg:sticky lg:top-20">
          <SuggestedArticles title={suggested.title} articles={suggested.items} />
          <AdSlot placement="ARTICLE_SIDEBAR" />
        </div>
      </aside>
      </div>
      {related.length > 0 && (
        <section className="mt-16" aria-labelledby="similaires">
          <SectionTitle id="similaires" title="À lire aussi" />
          <ArticleGrid articles={related} />
        </section>
      )}
    </>
  );
}
