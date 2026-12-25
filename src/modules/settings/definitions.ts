import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);
const httpsUrl = z.union([z.literal(""), z.url({ protocol: /^https$/, message: "Les liens doivent commencer par https://" })]);

export const settingsSchema = z.object({
  siteDescription: text(300).default("Journal numérique du Groupe Safen Médias."),
  contactEmail: z.union([z.literal(""), z.email("E-mail de contact invalide")]).default(""),
  contactPhone: text(40).default(""),
  facebook: httpsUrl.default("https://www.facebook.com/profile.php?id=100063877282353"),
  x: httpsUrl.default(""),
  instagram: httpsUrl.default(""),
  youtube: httpsUrl.default(""),
  commentsEnabled: z.boolean().default(true),
  bannerText: text(160).default(""),
  bannerLink: z.union([z.literal(""), z.string().trim().regex(/^(\/(?!\/)|https:\/\/)/, "Lien du bandeau : /chemin ou https://…").max(300)]).default(""),
  pageAbout: text(20_000).default(""),
  pageContact: text(20_000).default(""),
  pageLegal: text(20_000).default(""),
  pagePrivacy: text(20_000).default(""),
  pageTerms: text(20_000).default(""),
});

export type Settings = z.infer<typeof settingsSchema>;

/** Une page n'existe que si son texte a été saisi : aucun contenu n'est inventé. */
export const INSTITUTIONAL_PAGES = [
  { slug: "a-propos", key: "pageAbout", title: "À propos" },
  { slug: "contact", key: "pageContact", title: "Contact" },
  { slug: "mentions-legales", key: "pageLegal", title: "Mentions légales" },
  { slug: "confidentialite", key: "pagePrivacy", title: "Politique de confidentialité" },
  { slug: "conditions", key: "pageTerms", title: "Conditions d'utilisation et commentaires" },
] as const;
