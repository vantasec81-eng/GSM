import { Logo } from "@/components/shared/logo";
import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { connection } from "next/server";
import { AdSlot } from "@/components/public/ad-slot";
import { PublicNav } from "@/components/public/public-nav";
import { SocialIcon } from "@/components/public/social-icon";
import { getSiteUrl } from "@/config/env";
import { listPublicCategories } from "@/modules/articles/public";
import { INSTITUTIONAL_PAGES } from "@/modules/settings/definitions";
import { getSettings } from "@/modules/settings/service";

// Les pages sont rendues en parallèle du layout : ce réglage les couvre toutes, et le
// build n'a besoin ni de base de données ni de secrets.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  return { metadataBase: new URL(getSiteUrl()), openGraph: { siteName: "GSM", locale: "fr_SN" } };
}

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  // Rendu à chaque requête : un article retiré disparaît immédiatement.
  await connection();
  const [categories, settings] = await Promise.all([listPublicCategories(), getSettings()]);
  const pages = INSTITUTIONAL_PAGES.filter((p) => settings[p.key]);
  const socials = ([["Facebook", settings.facebook], ["X", settings.x], ["Instagram", settings.instagram], ["YouTube", settings.youtube]] as const).filter(([, url]) => url);
  const items = [{ href: "/", label: "Accueil" }, ...categories.map((c) => ({ href: `/categorie/${c.slug}`, label: c.name }))];
  const container = "mx-auto max-w-[1280px] px-4 md:px-6 lg:px-8";

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:p-3">Aller au contenu</a>
      <header className="on-dark bg-linear-to-r from-neutral-900 via-neutral-900 to-brand-900 text-white">
        <div className={`${container} flex items-center justify-between gap-3 py-3 sm:py-4`}>
          <Link href="/">
            <Logo className="h-14 w-auto sm:h-20" />
          </Link>
          <Link href="/recherche" className="flex min-h-11 items-center gap-2 rounded-full border border-white/30 px-4 text-sm font-semibold transition-colors hover:border-white hover:bg-white/10">
            <Search size={18} aria-hidden /> Recherche
          </Link>
        </div>
      </header>
      {/* Hors de l'en-tête pour rester visible pendant le défilement. */}
      <PublicNav items={items} />
      {settings.bannerText && (
        <p className="on-dark border-b-2 border-brand-500 bg-neutral-900 px-4 py-2 text-center text-sm font-semibold text-white">
          {settings.bannerLink ? <Link href={settings.bannerLink} className="underline">{settings.bannerText}</Link> : settings.bannerText}
        </p>
      )}
      <main id="contenu" className={`${container} w-full flex-1 py-8`}>{children}</main>
      <footer className="on-dark mt-12 border-t-8 border-brand-500 bg-neutral-900 py-10 text-sm text-neutral-300">
        <div className={`${container} space-y-6`}>
          <AdSlot placement="FOOTER_BANNER" />
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-6">
            <Logo className="h-20 w-auto" />
            <p className="max-w-md">{settings.siteDescription}</p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-3 border-t border-neutral-700 pt-6">
            <li><Link href="/journalistes" className="underline">La rédaction</Link></li>
            {pages.map((p) => <li key={p.slug}><Link href={`/${p.slug}`} className="underline">{p.title}</Link></li>)}
            </ul>
          {socials.length > 0 && (
            <ul aria-label="Réseaux sociaux" className="flex flex-wrap gap-3">
              {socials.map(([label, url]) => (
                <li key={label}>
                  <a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
                    className="grid size-11 place-items-center rounded-full border border-neutral-700 text-white transition-colors hover:border-brand-500 hover:bg-brand-500">
                    <SocialIcon name={label} className="size-5" />
                  </a>
                </li>
              ))}
            </ul>
          )}
          {(settings.contactEmail || settings.contactPhone) && <p className="break-words">{[settings.contactEmail, settings.contactPhone].filter(Boolean).join(" · ")}</p>}
          <p>© {new Date().getFullYear()} Groupe Safen Médias</p>
        </div>
      </footer>
    </div>
  );
}
