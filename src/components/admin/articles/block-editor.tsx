"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MediaPicker } from "@/components/admin/media-picker";
import type { UploadedMedia } from "@/components/admin/media-uploader";
import type { Block } from "@/modules/articles/content";

export type DraftBlock = { key: string; block: Block };

const LABELS: Record<Block["type"], string> = {
  paragraph: "Paragraphe",
  heading: "Intertitre",
  quote: "Citation",
  list: "Liste",
  video: "Vidéo YouTube",
  image: "Image",
};

function emptyBlock(type: Block["type"]): Block {
  switch (type) {
    case "paragraph": return { type, text: "" };
    case "heading": return { type, level: 2, text: "" };
    case "quote": return { type, text: "" };
    case "list": return { type, ordered: false, items: [""] };
    case "video": return { type, url: "" };
    case "image": return { type, mediaId: "", alt: "" };
  }
}

/** Retire les blocs vides avant l'envoi. */
export function toContent(drafts: DraftBlock[]): Block[] {
  return drafts.flatMap(({ block }): Block[] => {
    if (block.type === "list") {
      const items = block.items.filter((item) => item.trim());
      return items.length ? [{ ...block, items }] : [];
    }
    const value = block.type === "video" ? block.url : block.type === "image" ? block.mediaId : block.text;
    return value.trim() ? [block] : [];
  });
}

const inputClass = "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-base";

type MediaProps = { library: UploadedMedia[]; onUploaded: (media: UploadedMedia) => void };

function BlockFields({ block, label, onChange, library, onUploaded }: { block: Block; label: string; onChange: (b: Block) => void } & MediaProps) {
  switch (block.type) {
    case "image":
      return (
        <>
          <MediaPicker label={label} value={block.mediaId} library={library} onUploaded={onUploaded}
            onChange={(mediaId) => onChange({ ...block, mediaId, alt: library.find((m) => m.id === mediaId)?.altText ?? "" })} />
          <input aria-label="Légende" placeholder="Légende (facultative)" className={inputClass}
            value={block.caption ?? ""} onChange={(e) => onChange({ ...block, caption: e.target.value })} />
        </>
      );
    case "video":
      return <input type="url" aria-label={label} placeholder="https://www.youtube.com/watch?v=…" className={inputClass}
        value={block.url} onChange={(e) => onChange({ ...block, url: e.target.value })} />;
    case "list":
      return (
        <>
          <textarea aria-label={label} rows={4} className={inputClass} placeholder="Un élément par ligne"
            value={block.items.join("\n")} onChange={(e) => onChange({ ...block, items: e.target.value.split("\n") })} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={block.ordered} onChange={(e) => onChange({ ...block, ordered: e.target.checked })} />
            Liste numérotée
          </label>
        </>
      );
    case "heading":
      return (
        <div className="flex gap-2">
          <select aria-label="Niveau" className="rounded-md border border-neutral-300 bg-white px-2"
            value={block.level} onChange={(e) => onChange({ ...block, level: e.target.value === "3" ? 3 : 2 })}>
            <option value={2}>Titre</option>
            <option value={3}>Sous-titre</option>
          </select>
          <input aria-label={label} className={inputClass} value={block.text} onChange={(e) => onChange({ ...block, text: e.target.value })} />
        </div>
      );
    case "quote":
      return (
        <>
          <textarea aria-label={label} rows={3} className={inputClass} value={block.text}
            onChange={(e) => onChange({ ...block, text: e.target.value })} />
          <input aria-label="Auteur de la citation" placeholder="Auteur de la citation (facultatif)" className={inputClass}
            value={block.attribution ?? ""} onChange={(e) => onChange({ ...block, attribution: e.target.value })} />
        </>
      );
    case "paragraph":
      return <textarea aria-label={label} rows={5} className={inputClass} value={block.text}
        onChange={(e) => onChange({ ...block, text: e.target.value })} />;
  }
}

export function BlockEditor({ drafts, onChange, disabled, library, onUploaded }: { drafts: DraftBlock[]; onChange: (d: DraftBlock[]) => void; disabled: boolean } & MediaProps) {
  function move(from: number, offset: number) {
    const next = [...drafts];
    const [item] = next.splice(from, 1);
    if (!item) return;
    next.splice(from + offset, 0, item);
    onChange(next);
  }

  return (
    <fieldset disabled={disabled} className="space-y-3">
      <legend className="mb-1 text-sm font-medium">Contenu</legend>
      <p className="text-xs text-neutral-600">Mise en forme : **gras**, *italique*, [texte du lien](https://…)</p>
      {drafts.map(({ key, block }, index) => (
        <div key={key} className="space-y-2 rounded-lg border border-neutral-200 bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-600">{index + 1}. {LABELS[block.type]}</span>
            <div className="flex">
              <Button type="button" variant="ghost" size="sm" aria-label="Monter le bloc" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} aria-hidden /></Button>
              <Button type="button" variant="ghost" size="sm" aria-label="Descendre le bloc" disabled={index === drafts.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} aria-hidden /></Button>
              <Button type="button" variant="ghost" size="sm" aria-label="Supprimer le bloc" onClick={() => onChange(drafts.filter((d) => d.key !== key))}><Trash2 size={16} aria-hidden /></Button>
            </div>
          </div>
          <BlockFields library={library} onUploaded={onUploaded} block={block} label={`${LABELS[block.type]} ${index + 1}`}
            onChange={(b) => onChange(drafts.map((d) => (d.key === key ? { key, block: b } : d)))} />
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(LABELS) as Block["type"][]).map((type) => (
          <Button key={type} type="button" variant="outline" size="sm"
            onClick={() => onChange([...drafts, { key: crypto.randomUUID(), block: emptyBlock(type) }])}>
            + {LABELS[type]}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}
