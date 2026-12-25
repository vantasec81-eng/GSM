/* eslint-disable @next/next/no-img-element -- images servies avec contrôle d'accès */
import type { Metadata } from "next";
import { ActionButton, ActionForm } from "@/components/admin/action-form";
import { Button } from "@/components/ui/button";
import { control, panel } from "@/components/ui/controls";
import { requirePermission } from "@/modules/auth/session";
import { deleteMediaAction, updateMediaAction } from "@/modules/media/actions";
import { mediaUrl } from "@/modules/media/constants";
import { listMedia } from "@/modules/media/service";
import { LibraryUploader } from "./uploader";

export const metadata: Metadata = { title: "Médias" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requirePermission("media.read");
  const { q } = await searchParams;
  const items = await listMedia(user, { q: typeof q === "string" ? q.slice(0, 100) : undefined });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Médias</h1>
      <section className={`${panel} max-w-xl`}><LibraryUploader /></section>
      <form role="search" className="flex gap-2">
        <input name="q" type="search" aria-label="Rechercher un média" placeholder="Rechercher" defaultValue={q} className={control} />
        <Button type="submit" variant="outline">Filtrer</Button>
      </form>
      {!items.length && <p className={`${panel} text-neutral-600`}>Aucun média.</p>}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((media) => (
          <li key={media.id} className={`${panel} space-y-2`}>
            <img src={mediaUrl(media.id)} alt={media.altText} loading="lazy" className="aspect-video w-full rounded-md bg-neutral-100 object-contain" />
            <p className="text-xs break-all text-neutral-600">{media.originalName} · {media.uses ? `utilisé ${media.uses} fois` : "non utilisé"}</p>
            {media.editable ? (
              <>
                <ActionForm action={updateMediaAction.bind(null, media.id)} submitLabel="Enregistrer" className="space-y-2">
                  <input name="altText" aria-label="Texte alternatif" defaultValue={media.altText} required className={`${control} w-full`} />
                  <input name="caption" aria-label="Légende" placeholder="Légende" defaultValue={media.caption} className={`${control} w-full`} />
                </ActionForm>
                {!media.uses && <ActionButton destructive label="Supprimer" confirm="Le fichier sera supprimé définitivement." action={deleteMediaAction.bind(null, media.id)} />}
              </>
            ) : <p className="text-sm">{media.altText}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
