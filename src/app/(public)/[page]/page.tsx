import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleContent } from "@/components/shared/article-content";
import type { Block } from "@/modules/articles/content";
import { INSTITUTIONAL_PAGES } from "@/modules/settings/definitions";
import { getSetting } from "@/modules/settings/service";

type Props = { params: Promise<{ page: string }> };

async function load(slug: string) {
  const page = INSTITUTIONAL_PAGES.find((p) => p.slug === slug);
  const text = page ? await getSetting(page.key) : "";
  return page && text ? { ...page, text } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await load((await params).page);
  return page ? { title: page.title, alternates: { canonical: `/${page.slug}` } } : {};
}

export default async function InstitutionalPage({ params }: Props) {
  const page = await load((await params).page);
  if (!page) notFound();
  const blocks = page.text.split(/\r?\n\s*\r?\n/).filter((part) => part.trim()).map((part): Block =>
    part.startsWith("## ") ? { type: "heading", level: 2, text: part.slice(3).trim() } : { type: "paragraph", text: part.trim() });
  return (
    <article className="mx-auto max-w-2xl">
      <h1 className="mb-8 text-4xl font-extrabold">{page.title}</h1>
      <ArticleContent blocks={blocks} />
    </article>
  );
}
