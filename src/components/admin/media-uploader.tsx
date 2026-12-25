"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { control } from "@/components/ui/controls";
import { ACCEPTED_TYPES, MAX_UPLOAD_BYTES } from "@/modules/media/constants";

export type UploadedMedia = { id: string; altText: string };

export function MediaUploader({ onUploaded }: { onUploaded: (media: UploadedMedia) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [inputKey, setInputKey] = useState(0);

  // Pas de <form> : ce composant est aussi placé à l'intérieur de l'éditeur.
  async function send() {
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) return setError("Fichier trop volumineux (8 Mo maximum)");
    setPending(true);
    setError("");
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("altText", altText);
      const response = await fetch("/api/v1/admin/media", { method: "POST", body });
      const result = await response.json();
      if (!result.success) return setError(result.error.message);
      onUploaded(result.data);
      setFile(null);
      setAltText("");
      setInputKey((k) => k + 1);
    } catch {
      setError("Envoi impossible. Réessayez.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <input key={inputKey} type="file" accept={ACCEPTED_TYPES} aria-label="Image à importer" className="block w-full text-sm"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      <input aria-label="Texte alternatif" placeholder="Décrivez l'image (obligatoire)" maxLength={250} value={altText}
        onChange={(e) => setAltText(e.target.value)} className={`${control} w-full`} />
      <Button type="button" variant="outline" size="sm" disabled={!file || altText.trim().length < 3 || pending} onClick={send}>
        {pending ? "Envoi…" : "Importer"}
      </Button>
      {error && <p role="alert" className="text-sm text-danger-500">{error}</p>}
    </div>
  );
}
