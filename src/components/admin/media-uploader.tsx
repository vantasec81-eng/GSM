"use client";

import { useState } from "react";
import { control } from "@/components/ui/controls";
import { ACCEPTED_TYPES, MAX_UPLOAD_BYTES } from "@/modules/media/constants";

export type UploadedMedia = { id: string; altText: string };

/** Sans description saisie, le nom du fichier sert de texte alternatif (modifiable dans Médias). */
function defaultAltText(fileName: string) {
  const name = fileName.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim().slice(0, 250);
  return name.length >= 3 ? name : "Image GSM";
}

export function MediaUploader({ onUploaded }: { onUploaded: (media: UploadedMedia) => void }) {
  const [altText, setAltText] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [inputKey, setInputKey] = useState(0);

  // Pas de <form> : ce composant est aussi placé à l'intérieur de l'éditeur.
  // L'envoi part dès le choix du fichier.
  async function send(file: File) {
    setError("");
    setInputKey((k) => k + 1); // permet de rechoisir le même fichier après une erreur
    if (file.size > MAX_UPLOAD_BYTES) return setError("Fichier trop volumineux (8 Mo maximum)");
    setPending(true);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("altText", altText.trim().length >= 3 ? altText : defaultAltText(file.name));
      const response = await fetch("/api/v1/admin/media", { method: "POST", body });
      const result = await response.json();
      if (!result.success) return setError(result.error.message);
      onUploaded(result.data);
      setAltText("");
    } catch {
      setError("Envoi impossible. Réessayez.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <input aria-label="Texte alternatif" placeholder="Description de l'image (facultatif)" maxLength={250} value={altText}
        onChange={(e) => setAltText(e.target.value)} className={`${control} w-full`} />
      <input key={inputKey} type="file" accept={ACCEPTED_TYPES} aria-label="Image à importer" disabled={pending}
        className="block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-md file:border file:border-neutral-300 file:bg-neutral-100 file:px-3 file:py-2 file:font-medium"
        onChange={(e) => { const file = e.target.files?.[0]; if (file) void send(file); }} />
      {pending && <p role="status" className="text-sm text-neutral-600">Envoi en cours…</p>}
      {error && <p role="alert" className="text-sm text-danger-500">{error}</p>}
    </div>
  );
}
