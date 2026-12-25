import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleGrid } from "@/components/public/article-card";
import { Pagination } from "@/components/public/pagination";
import { parsePage } from "@/lib/pagination";
import { listCategoryArticles, listPublicCategories } from "@/modules/articles/public";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };

async function findCategory(slug: string) {
  return (await listPublicCategories()).find((c) => c.slug === slug);
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const category = await findCategory((await params).slug);
  if (!category) return {};
  const page = parsePage((await searchParams).page);
  return {
    title: page > 1 ? `${category.name} — page ${page}` : category.name,
    description: category.description ?? `Toute l'actualité ${category.name} sur GSM.`,
    alternates: { canonical: `/categorie/${category.slug}${page > 1 ? `?page=${page}` : ""}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await findCategory((await params).slug);
  if (!category) notFound();
  const page = parsePage((await searchParams).page);
  const { items, pages } = await listCategoryArticles(category.slug, page);

  return (
    <>
      <nav aria-label="Fil d'Ariane" className="text-sm text-neutral-600">
        <Link href="/" className="underline">Accueil</Link> / {category.name}
      </nav>
      <h1 className="mt-3 border-b-4 border-l-8 border-b-neutral-900 border-l-brand-500 py-2 pl-4 text-4xl font-extrabold uppercase">{category.name}</h1>
      {category.description && <p className="mt-2 text-neutral-600">{category.description}</p>}
      <div className="mt-8">
        {items.length ? <ArticleGrid articles={items} /> : <p className="text-neutral-600">Aucun article dans cette rubrique pour le moment.</p>}
      </div>
      <Pagination page={page} pages={pages} href={(p) => `/categorie/${category.slug}?page=${p}`} />
    </>
  );
}
