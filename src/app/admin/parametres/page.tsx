import type { Metadata } from "next";
import { ActionForm } from "@/components/admin/action-form";
import { control, panel, textarea } from "@/components/ui/controls";
import { requirePermission } from "@/modules/auth/session";
import { saveSettingsAction } from "@/modules/settings/actions";
import { INSTITUTIONAL_PAGES } from "@/modules/settings/definitions";
import { getSettings } from "@/modules/settings/service";

export const metadata: Metadata = { title: "Paramètres" };

const FIELDS = [
  ["siteDescription", "Description du journal"], ["contactEmail", "E-mail de contact"], ["contactPhone", "Téléphone"],
  ["facebook", "Page Facebook"], ["x", "Compte X"], ["instagram", "Compte Instagram"], ["youtube", "Chaîne YouTube"],
  ["bannerText", "Bandeau d'actualité (vide = masqué)"], ["bannerLink", "Lien du bandeau"],
] as const;

export default async function SettingsPage() {
  await requirePermission("settings.manage");
  const settings = await getSettings();
  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Paramètres</h1>
      <ActionForm action={saveSettingsAction} submitLabel="Enregistrer" className="space-y-4">
        <section className={`${panel} space-y-3`}>
          {FIELDS.map(([name, label]) => (
            <label key={name} className="block text-sm font-medium">
              {label}
              <input name={name} defaultValue={settings[name]} className={`${control} mt-1 w-full`} />
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm">
            <input name="commentsEnabled" type="checkbox" defaultChecked={settings.commentsEnabled} /> Commentaires ouverts
          </label>
        </section>
        <section className={`${panel} space-y-3`}>
          <h2 className="font-bold">Pages institutionnelles</h2>
          <p className="text-sm text-neutral-600">Ligne vide entre les paragraphes, « ## » devant un intertitre. Une page vide n&apos;est pas publiée.</p>
          {INSTITUTIONAL_PAGES.map((page) => (
            <label key={page.key} className="block text-sm font-medium">
              {page.title}
              <textarea name={page.key} rows={6} defaultValue={settings[page.key]} className={`${textarea} mt-1`} />
            </label>
          ))}
        </section>
      </ActionForm>
    </div>
  );
}
