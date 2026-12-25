"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { MediaPicker } from "@/components/admin/media-picker";
import type { UploadedMedia } from "@/components/admin/media-uploader";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field } from "@/components/ui/field";
import { deleteArticleAction, saveArticleAction, transitionArticleAction, type ActionResult } from "@/modules/articles/actions";
import type { Block } from "@/modules/articles/content";
import type { EditorialAction } from "@/modules/editorial/workflow";
import { BlockEditor, toContent, type DraftBlock } from "./block-editor";

export type EditorArticle = {
  id: string;
  updatedAt: string;
  title: string;
  excerpt: string;
  categoryId: string;
  content: Block[];
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  isFeatured: boolean;
  featuredImageId: string;
};

type Props = {
  article?: EditorArticle;
  categories: { id: string; name: string }[];
  editable: boolean;
  deletable: boolean;
  canFeature: boolean;
  actions: EditorialAction[];
  media: UploadedMedia[];
};

const ACTIONS: Record<EditorialAction, { label: string; confirm?: string }> = {
  submit: { label: "Soumettre à validation", confirm: "L'article sera transmis à la rédaction en chef." },
  revise: { label: "Repasser en brouillon" },
  approve: { label: "Approuver" },
  requestChanges: { label: "Demander des corrections" },
  schedule: { label: "Programmer" },
  unschedule: { label: "Annuler la programmation" },
  publish: { label: "Publier maintenant", confirm: "L'article deviendra visible publiquement." },
  archive: { label: "Archiver", confirm: "L'article sera retiré du circuit de publication. Il ne pourra plus être modifié." },
};

export function ArticleEditor({ article, categories, editable, deletable, canFeature, actions, media }: Props) {
  const router = useRouter();
  const [library, setLibrary] = useState(media);
  const addMedia = (item: UploadedMedia) => setLibrary((l) => [item, ...l.filter((m) => m.id !== item.id)]);
  const [form, setForm] = useState({
    title: article?.title ?? "",
    excerpt: article?.excerpt ?? "",
    categoryId: article?.categoryId ?? "",
    tags: article?.tags.join(", ") ?? "",
    seoTitle: article?.seoTitle ?? "",
    seoDescription: article?.seoDescription ?? "",
    isFeatured: article?.isFeatured ?? false,
    featuredImageId: article?.featuredImageId ?? "",
  });
  const [drafts, setDrafts] = useState<DraftBlock[]>(
    () => article?.content.map((block, i) => ({ key: String(i), block })) ?? [],
  );
  const [dirty, setDirty] = useState(false);
  const [comment, setComment] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [message, setMessage] = useState<{ error?: string; success?: string }>({});
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
  }

  function perform(work: () => Promise<ActionResult>, success: string, after?: (result: { id?: string }) => void) {
    setMessage({});
    startTransition(async () => {
      try {
        const result = await work();
        // En cas d'erreur, la saisie reste intacte.
        if (!result.ok) return setMessage({ error: result.error });
        setMessage({ success });
        if (after) after(result);
        else router.refresh();
      } catch {
        setMessage({ error: "Connexion au serveur impossible. Votre saisie est conservée." });
      }
    });
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    const input = {
      ...form,
      featuredImageId: form.featuredImageId || null,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      content: toContent(drafts),
    };
    perform(
      () => saveArticleAction(input, article && { id: article.id, updatedAt: article.updatedAt }),
      "Article enregistré.",
      (result) => {
        setDirty(false);
        if (article) router.refresh();
        else router.replace(`/admin/articles/${result.id}`);
      },
    );
  }

  function transition(action: EditorialAction) {
    if (!article) return;
    perform(
      () => transitionArticleAction(article.id, action, {
        updatedAt: article.updatedAt,
        comment: comment || undefined,
        // Heure saisie dans le fuseau du navigateur, envoyée en UTC.
        scheduledAt: action === "schedule" && scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
      }),
      "Statut mis à jour.",
    );
  }

  const textarea = "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 disabled:bg-neutral-100";

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <form id="article-form" onSubmit={save} className="space-y-4">
        <Field label="Titre" name="title" required minLength={5} maxLength={180} disabled={!editable}
          value={form.title} onChange={(e) => set("title", e.target.value)} />
        <div className="space-y-1.5">
          <label htmlFor="excerpt" className="block text-sm font-medium">Résumé</label>
          <textarea id="excerpt" rows={3} maxLength={500} disabled={!editable} className={textarea}
            value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
        </div>
        <BlockEditor library={library} onUploaded={addMedia} drafts={drafts} disabled={!editable} onChange={(d) => { setDrafts(d); setDirty(true); }} />
      </form>

      <aside className="space-y-4">
        <section className="space-y-3 rounded-lg border border-neutral-200 bg-white p-4" aria-label="Actions éditoriales">
          {message.error && <p role="alert" className="rounded-md bg-danger-50 p-3 text-sm">{message.error}</p>}
          {message.success && <p role="status" className="rounded-md bg-success-50 p-3 text-sm">{message.success}</p>}
          {dirty && <p className="text-sm font-medium">Modifications non enregistrées.</p>}
          {editable && (
            <Button type="submit" form="article-form" variant={actions.length ? "outline" : "primary"} className="w-full" disabled={pending}>
              {article ? "Enregistrer" : "Enregistrer le brouillon"}
            </Button>
          )}
          {actions.includes("requestChanges") && (
            <div className="space-y-1.5">
              <label htmlFor="comment" className="block text-sm font-medium">Commentaire de relecture</label>
              <textarea id="comment" rows={3} maxLength={2000} className={textarea} value={comment} onChange={(e) => setComment(e.target.value)} />
            </div>
          )}
          {actions.includes("schedule") && (
            <Field label="Date de programmation" name="scheduledAt" type="datetime-local"
              value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
          )}
          {actions.map((action) => {
            const { label, confirm } = ACTIONS[action];
            // On n'agit que sur la version enregistrée.
            const blocked = pending || dirty || (action === "schedule" && !scheduledAt) || (action === "requestChanges" && !comment.trim());
            const variant = action === "approve" || action === "publish" || action === "submit" ? "primary" : "secondary";
            return confirm ? (
              <ConfirmDialog key={action} title={`${label} ?`} description={confirm} confirmLabel="Confirmer" onConfirm={() => transition(action)}
                trigger={<Button type="button" variant={variant} className="w-full" disabled={blocked}>{label}</Button>} />
            ) : (
              <Button key={action} type="button" variant={variant} className="w-full" disabled={blocked} onClick={() => transition(action)}>{label}</Button>
            );
          })}
          {deletable && article && (
            <ConfirmDialog destructive title="Supprimer cet article ?" description="Il disparaîtra des listes du back-office." confirmLabel="Supprimer"
              onConfirm={() => perform(() => deleteArticleAction(article.id), "Article supprimé.", () => { setDirty(false); router.replace("/admin/articles"); })}
              trigger={<Button type="button" variant="ghost" className="w-full" disabled={pending}>Supprimer</Button>} />
          )}
        </section>

        <fieldset disabled={!editable} className="space-y-3 rounded-lg border border-neutral-200 bg-white p-4">
          <legend className="sr-only">Réglages</legend>
          <div className="space-y-1.5">
            <label htmlFor="categoryId" className="block text-sm font-medium">Catégorie</label>
            <select id="categoryId" form="article-form" required className="h-10 w-full rounded-md border border-neutral-300 bg-white px-2"
              value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
              <option value="">Choisir…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <MediaPicker label="Image principale" value={form.featuredImageId} library={library} onUploaded={addMedia}
            onChange={(id) => set("featuredImageId", id)} />
          <Field label="Tags" name="tags" description="Séparés par des virgules." value={form.tags} onChange={(e) => set("tags", e.target.value)} />
          <Field label="Titre SEO" name="seoTitle" maxLength={70} form="article-form" value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} />
          <Field label="Description SEO" name="seoDescription" maxLength={170} form="article-form" value={form.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} />
          {canFeature && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} />
              Mettre à la une
            </label>
          )}
        </fieldset>
      </aside>
    </div>
  );
}
