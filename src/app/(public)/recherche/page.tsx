import type { Metadata } from "next";
import { headers } from "next/headers";
import { z } from "zod";
import { ArticleGrid } from "@/components/public/article-card";
import { Pagination } from "@/components/public/pagination";
import { Button } from "@/components/ui/button";
import { parsePage } from "@/lib/pagination";
import { clientIp, consumeRateLimit } from "@/lib/security/rate-limit";
import { searchArticles } from "@/modules/articles/public";

export const metadata: Metadata = { title: "Recherche", robots: { index: false, follow: true } };

const querySchema = z.string().trim().min(2).max(100);

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const params = await searchParams;
  const parsed = querySchema.safeParse(params.q);
  const page = parsePage(params.page);
  const allowed = !parsed.success || (await consumeRateLimit("search", clientIp(await headers()), 30, 60_000));
  const results = parsed.success && allowed ? await searchArticles(parsed.data, page) : null;

  return (
    <>
      <h1 className="text-3xl font-extrabold">Recherche</h1>
      <form role="search" className="mt-4 flex max-w-xl gap-2">
        <input type="search" name="q" aria-label="Votre recherche" defaultValue={typeof params.q === "string" ? params.q : ""}
          minLength={2} maxLength={100} required className="h-10 min-w-0 flex-1 rounded-md border border-neutral-300 px-3" />
        <Button type="submit">Rechercher</Button>
      </form>
      <div className="mt-8">
        {params.q !== undefined && !parsed.success && <p role="alert">Saisissez entre 2 et 100 caractères.</p>}
        {!allowed && <p role="alert">Trop de recherches. Patientez une minute.</p>}
        {results && parsed.success && (
          <>
            <p role="status" className="mb-4 text-neutral-600">
              {results.total ? `${results.total} résultat(s) pour « ${parsed.data} »` : `Aucun résultat pour « ${parsed.data} ».`}
            </p>
            <ArticleGrid articles={results.items} />
            <Pagination page={page} pages={results.pages} href={(p) => `/recherche?q=${encodeURIComponent(parsed.data)}&page=${p}`} />
          </>
        )}
      </div>
    </>
  );
}
