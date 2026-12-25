import Link from "next/link";

export function Pagination({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-4 text-sm">
      {page > 1 && <Link href={href(page - 1)} className="underline">Précédent</Link>}
      <span className="text-neutral-600">Page {page} sur {pages}</span>
      {page < pages && <Link href={href(page + 1)} className="underline">Suivant</Link>}
    </nav>
  );
}
