import Link from "next/link";

export function SectionTitle({ id, title, href }: { id: string; title: string; href?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b-4 border-neutral-900">
      <h2 id={id} className="bg-brand-500 px-4 py-2 text-lg font-extrabold tracking-wide text-white uppercase">{title}</h2>
      {href && <Link href={href} className="group/more py-2 text-sm font-bold text-brand-500 hover:underline">Voir toutes les actualités <span aria-hidden className="inline-block transition-transform group-hover/more:translate-x-1">→</span></Link>}
    </div>
  );
}
