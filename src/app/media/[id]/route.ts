import { getCurrentUser } from "@/modules/auth/session";
import { readMedia } from "@/modules/media/service";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const media = await readMedia((await params).id, Boolean(await getCurrentUser()));
  if (!media) return new Response("Introuvable", { status: 404 });
  return new Response(new Uint8Array(media.body), {
    headers: {
      "Content-Type": media.mimeType,
      "Content-Security-Policy": "default-src 'none'",
      // Courte durée : un article retiré doit rendre son image inaccessible.
      "Cache-Control": media.isPublic ? "public, max-age=300" : "private, no-store",
    },
  });
}
