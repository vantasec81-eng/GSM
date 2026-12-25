"use client";

/* eslint-disable @next/next/no-img-element -- images servies avec contrôle d'accès */
import { control } from "@/components/ui/controls";
import { mediaUrl } from "@/modules/media/constants";
import { MediaUploader, type UploadedMedia } from "./media-uploader";

type Props = {
  label: string;
  value: string;
  library: UploadedMedia[];
  onChange: (id: string) => void;
  onUploaded: (media: UploadedMedia) => void;
  name?: string;
};

export function MediaPicker({ label, value, library, onChange, onUploaded, name }: Props) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">
        {label}
        <select name={name} value={value} onChange={(e) => onChange(e.target.value)} className={`${control} mt-1.5 w-full`}>
          <option value="">Aucune</option>
          {library.map((m) => <option key={m.id} value={m.id}>{m.altText}</option>)}
        </select>
      </label>
      {value && <img src={mediaUrl(value)} alt="" className="max-h-48 rounded-md border border-neutral-200" />}
      <details>
        <summary className="cursor-pointer text-sm text-brand-500">Importer une image</summary>
        <div className="mt-2">
          <MediaUploader onUploaded={(media) => { onUploaded(media); onChange(media.id); }} />
        </div>
      </details>
    </div>
  );
}
