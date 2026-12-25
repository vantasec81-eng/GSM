import { z } from "zod";

const text = z.string().trim().min(1).max(10_000);

/** Identifiant d'une vidéo YouTube, seul fournisseur autorisé au MVP. */
export function youtubeId(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  let id: string | null = null;
  if (url.hostname === "youtu.be") id = url.pathname.slice(1);
  else if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) id = url.searchParams.get("v");
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export const blockSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("paragraph"), text }),
  z.strictObject({ type: z.literal("heading"), level: z.union([z.literal(2), z.literal(3)]), text }),
  z.strictObject({ type: z.literal("quote"), text, attribution: z.string().trim().max(200).optional() }),
  z.strictObject({ type: z.literal("list"), ordered: z.boolean(), items: z.array(text).min(1).max(100) }),
  z.strictObject({ type: z.literal("image"), mediaId: z.uuid("Choisissez une image"), alt: z.string().trim().max(250), caption: z.string().trim().max(300).optional() }),
  z.strictObject({
    type: z.literal("video"),
    url: z.string().max(300).refine((v) => youtubeId(v) !== null, "Adresse YouTube invalide"),
  }),
]);

export const contentSchema = z.array(blockSchema).max(300);

export type Block = z.infer<typeof blockSchema>;

/** Relit un contenu stocké : un bloc non conforme est ignoré, jamais rendu tel quel. */
export function parseContent(value: unknown): Block[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const parsed = blockSchema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
}

export type Inline =
  | { type: "text"; value: string }
  | { type: "bold" | "italic"; value: string }
  | { type: "link"; value: string; href: string };

const INLINE = /\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|\[([^\]\n]+)\]\(([^()\s]+)\)/g;

/** Mise en forme en ligne (**gras**, *italique*, [lien](url)), sans aucun HTML. */
export function parseInline(source: string): Inline[] {
  const parts: Inline[] = [];
  let last = 0;
  for (const match of source.matchAll(INLINE)) {
    const [raw, bold, italic, label, href] = match;
    if (match.index > last) parts.push({ type: "text", value: source.slice(last, match.index) });
    if (bold) parts.push({ type: "bold", value: bold });
    else if (italic) parts.push({ type: "italic", value: italic });
    else if (label && href && /^(https?:\/\/|mailto:)/i.test(href)) parts.push({ type: "link", value: label, href });
    else parts.push({ type: "text", value: raw });
    last = match.index + raw.length;
  }
  if (last < source.length) parts.push({ type: "text", value: source.slice(last) });
  return parts;
}

/** L'image principale est déjà affichée en tête d'article : on ne la répète pas dans le texte. */
export const withoutImage = (blocks: Block[], mediaId: string | null | undefined) =>
  blocks.filter((b) => b.type !== "image" || b.mediaId !== mediaId);
