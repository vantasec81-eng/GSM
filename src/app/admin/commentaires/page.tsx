import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton } from "@/components/admin/action-form";
import { panel } from "@/components/ui/controls";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { requirePermission } from "@/modules/auth/session";
import { deleteCommentAction, moderateCommentAction } from "@/modules/comments/actions";
import { listComments } from "@/modules/comments/service";

export const metadata: Metadata = { title: "Commentaires" };

const TABS = { PENDING: "En attente", APPROVED: "Publiés", REJECTED: "Refusés", SPAM: "Indésirables" } as const;
type Tab = keyof typeof TABS;

export default async function CommentsPage({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  const user = await requirePermission("comments.moderate");
  const { statut } = await searchParams;
  const status: Tab = statut && Object.hasOwn(TABS, statut) ? (statut as Tab) : "PENDING";
  const comments = await listComments(user, status);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Commentaires</h1>
      <nav aria-label="Filtrer par statut" className="flex flex-wrap gap-2">
        {(Object.keys(TABS) as Tab[]).map((tab) => (
          <Link key={tab} href={`/admin/commentaires?statut=${tab}`} aria-current={tab === status ? "page" : undefined}
            className={cn("rounded-md px-3 py-1.5 text-sm font-medium", tab === status ? "bg-brand-50 text-brand-700" : "bg-white")}>
            {TABS[tab]}
          </Link>
        ))}
      </nav>
      {!comments.length && <p className={`${panel} text-neutral-600`}>Aucun commentaire.</p>}
      {comments.map((comment) => (
        <article key={comment.id} className={`${panel} space-y-2`}>
          <p className="text-sm text-neutral-600">
            <span className="font-semibold text-neutral-900">{comment.authorName}</span> · {comment.authorEmail} · {formatDateTime(comment.createdAt)}
            <br />Sur <Link href={`/article/${comment.article.slug}`} className="underline">{comment.article.title}</Link>
          </p>
          <p className="break-words whitespace-pre-line">{comment.content}</p>
          <div className="flex flex-wrap items-center gap-2">
            {status !== "APPROVED" && <ActionButton label="Approuver" action={moderateCommentAction.bind(null, comment.id, "APPROVED")} />}
            {status !== "REJECTED" && <ActionButton label="Refuser" action={moderateCommentAction.bind(null, comment.id, "REJECTED")} />}
            {status !== "SPAM" && <ActionButton label="Signaler comme indésirable" action={moderateCommentAction.bind(null, comment.id, "SPAM")} />}
            <ActionButton destructive label="Supprimer" confirm="Le commentaire sera supprimé définitivement." action={deleteCommentAction.bind(null, comment.id)} />
          </div>
        </article>
      ))}
    </div>
  );
}
