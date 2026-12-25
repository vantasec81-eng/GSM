import { ActionForm } from "@/components/admin/action-form";
import { control, textarea } from "@/components/ui/controls";
import { formatDate } from "@/lib/format";
import { submitCommentAction } from "@/modules/comments/actions";
import { listApprovedComments } from "@/modules/comments/service";

export async function CommentSection({ articleId }: { articleId: string }) {
  const comments = await listApprovedComments(articleId);
  return (
    <section aria-labelledby="commentaires" className="mt-12 border-t border-neutral-200 pt-8">
      <h2 id="commentaires" className="text-2xl font-bold">Commentaires ({comments.length})</h2>
      <ul className="mt-4 space-y-4">
        {comments.map((c) => (
          <li key={c.id} className="rounded-lg bg-neutral-100 p-4">
            <p className="text-sm font-semibold">{c.authorName} <span className="font-normal text-neutral-600">· {formatDate(c.createdAt)}</span></p>
            <p className="mt-1 break-words whitespace-pre-line">{c.content}</p>
          </li>
        ))}
      </ul>
      <ActionForm action={submitCommentAction.bind(null, articleId)} submitLabel="Envoyer" resetOnSuccess className="mt-6 space-y-3">
        <input name="name" aria-label="Votre nom" placeholder="Votre nom ou pseudonyme" required minLength={2} maxLength={60} className={`${control} w-full`} />
        <input name="email" type="email" aria-label="Votre e-mail" placeholder="Votre e-mail (non publié)" required maxLength={200} className={`${control} w-full`} />
        <textarea name="content" aria-label="Votre commentaire" placeholder="Votre commentaire" required minLength={3} maxLength={2000} rows={4} className={textarea} />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <label className="flex gap-2 text-sm">
          <input name="consent" type="checkbox" required />
          J&apos;accepte que mon nom et mon message soient publiés après modération.
        </label>
      </ActionForm>
    </section>
  );
}
