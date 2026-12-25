import Link from "next/link";
import { ArticleStatusBadge } from "@/components/admin/article-status-badge";
import type { ArticleStatus } from "@/generated/prisma/enums";
import { formatDateTime } from "@/lib/format";

type Row = {
  id: string;
  title: string;
  status: ArticleStatus;
  updatedAt: Date;
  publishedAt: Date | null;
  author: { name: string };
  category: { name: string };
};

export function ArticleTable({ articles, empty }: { articles: Row[]; empty: string }) {
  if (!articles.length) return <p className="rounded-lg border border-neutral-200 bg-white p-8 text-center text-neutral-600">{empty}</p>;
  // Liste en cartes sur mobile, colonnes sur grand écran (05 §5.6).
  return (
    <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
      {articles.map((a) => (
        <li key={a.id} className="grid gap-2 p-4 lg:grid-cols-[1fr_180px_170px] lg:items-center">
          <div className="min-w-0">
            <Link href={`/admin/articles/${a.id}`} className="font-semibold break-words hover:text-brand-500">{a.title}</Link>
            <p className="text-xs text-neutral-600">{a.category.name} · {a.author.name}</p>
          </div>
          <div><ArticleStatusBadge status={a.status} /></div>
          <p className="text-xs text-neutral-600">
            Modifié le {formatDateTime(a.updatedAt)}
            {a.publishedAt && <><br />Publié le {formatDateTime(a.publishedAt)}</>}
          </p>
        </li>
      ))}
    </ul>
  );
}
