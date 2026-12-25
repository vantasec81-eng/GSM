import { AppError } from "@/lib/errors";
import { isSameOrigin } from "@/lib/security/origin";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { getCurrentUser } from "@/modules/auth/session";
import { MAX_UPLOAD_BYTES } from "@/modules/media/constants";
import { uploadMedia } from "@/modules/media/service";

const fail = (status: number, code: string, message: string) => Response.json({ success: false, error: { code, message } }, { status });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "FORBIDDEN", "Origine refusée");
  const user = await getCurrentUser();
  if (!user) return fail(401, "UNAUTHENTICATED", "Connexion requise");
  if (!(await consumeRateLimit("upload", user.id, 30, 60_000))) return fail(429, "RATE_LIMITED", "Trop d'envois, patientez");
  // Refus avant de lire le corps.
  if (Number(request.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES + 100_000) return fail(413, "TOO_LARGE", "Fichier trop volumineux (8 Mo maximum)");

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail(400, "VALIDATION_ERROR", "Fichier manquant");
  try {
    const data = await uploadMedia(user, { name: file.name, data: Buffer.from(await file.arrayBuffer()) }, {
      altText: String(form!.get("altText") ?? ""),
      caption: String(form!.get("caption") ?? ""),
    });
    return Response.json({ success: true, data }, { status: 201 });
  } catch (error) {
    if (error instanceof AppError) return fail(422, error.code, error.message);
    if (error instanceof Error && error.name === "ZodError") return fail(422, "VALIDATION_ERROR", "Décrivez l'image (texte alternatif)");
    console.error("[media]", error);
    return fail(500, "INTERNAL", "Envoi impossible");
  }
}
