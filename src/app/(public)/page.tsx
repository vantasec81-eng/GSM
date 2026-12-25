import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/public/ad-slot";
import { ArticleCard, ArticleGrid } from "@/components/public/article-card";
import { SectionTitle } from "@/components/public/section-title";
import { getHomeArticles, listPopularArticles } from "@/modules/articles/public";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [{ featured, latest, sections }, popular] = await Promise.all([getHomeArticles(), listPopularArticles()]);

  return (
    <>
      <h1 className="sr-only">Actualités — Groupe Safen Médias</h1>
      {!featured && <p className="py-20 text-center text-lg text-neutral-600">Aucun article n&apos;est publié pour le moment.</p>}
      <AdSlot placement="HOME_HERO" />
      {featured && <ArticleCard article={featured} featured />}
      {latest.length > 0 && (
        <section className="mt-12" aria-labelledby="dernieres">
          <SectionTitle id="dernieres" title="Dernières actualités" />
          <ArticleGrid articles={latest} />
        </section>
      )}
      <AdSlot placement="HOME_BETWEEN_ARTICLES" />
      {popular.length > 0 && (
        <section className="on-dark mt-12 rounded-lg bg-neutral-900 p-6 text-white" aria-labelledby="populaires">
          <h2 id="populaires" className="mb-4 border-l-8 border-brand-500 pl-3 text-2xl font-extrabold uppercase">Les plus lus</h2>
          <ol className="divide-y divide-neutral-700">
            {popular.map((a, i) => (
              <li key={a.id} className="flex items-center gap-4 py-3">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center bg-brand-500 font-extrabold">{i + 1}</span>
                <Link href={`/article/${a.slug}`} className="font-semibold hover:text-brand-200">{a.title}</Link>
              </li>
            ))}
          </ol>
        </section>
      )}
      {sections.map(({ category, articles }) => (
        <section key={category.slug} className="mt-12" aria-labelledby={`rubrique-${category.slug}`}>
          <SectionTitle id={`rubrique-${category.slug}`} title={category.name} href={`/categorie/${category.slug}`} />
          <ArticleGrid articles={articles} />
        </section>
      ))}
    </>
  );
}
