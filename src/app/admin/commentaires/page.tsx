import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton } from "@/components/admin/action-form";
import { panel } from "@/components/ui/controls";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { can } from "@/modules/auth/permissions";
import { requirePermission } from "@/modules/auth/session";
import { deleteCommentAction, moderateCommentAction } from "@/modules/comments/actions";
import { listComments } from "@/modules/comments/service";

export const metadata: Metadata = { title: "Commentaires" };

const TABS = { APPROVED: "Publiés", REJECTED: "Bloqués", SPAM: "Indésirables", PENDING: "En attente" } as const;
type Tab = keyof typeof TABS;

export default async function CommentsPage({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  const user = await requirePermission("comments.moderate");
  const { statut } = await searchParams;
  const status: Tab = statut && Object.hasOwn(TABS, statut) ? (statut as Tab) : "APPROVED";
  const comments = await listComments(user, status);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Commentaires</h1>
      {can(user.role, "settings.manage") && (
        <p className="text-sm text-neutral-600">
          Pour désactiver tous les commentaires, décochez « Commentaires ouverts » dans les{" "}
          <Link href="/admin/parametres" className="underline">Paramètres</Link>.
        </p>
      )}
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
            <span className="font-semibold text-neutral-900">{comment.authorName}</span> · {comment.authorEmail && `${comment.authorEmail} · `}{formatDateTime(comment.createdAt)}
            <br />Sur <Link href={`/article/${comment.article.slug}`} className="underline">{comment.article.title}</Link>
          </p>
          <p className="break-words whitespace-pre-line">{comment.content}</p>
          <div className="flex flex-wrap items-center gap-2">
            {status !== "APPROVED" && <ActionButton label="Publier" action={moderateCommentAction.bind(null, comment.id, "APPROVED")} />}
            {status !== "REJECTED" && <ActionButton label="Bloquer" action={moderateCommentAction.bind(null, comment.id, "REJECTED")} />}
            {status !== "SPAM" && <ActionButton label="Signaler comme indésirable" action={moderateCommentAction.bind(null, comment.id, "SPAM")} />}
            <ActionButton destructive label="Supprimer" confirm="Le commentaire sera supprimé définitivement." action={deleteCommentAction.bind(null, comment.id)} />
          </div>
        </article>
      ))}
    </div>
  );
}
