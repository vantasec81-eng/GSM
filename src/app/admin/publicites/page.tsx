import type { Metadata } from "next";
import { ActionButton, ActionForm } from "@/components/admin/action-form";
import { Button } from "@/components/ui/button";
import { control, panel } from "@/components/ui/controls";
import { formatDate } from "@/lib/format";
import { createAdvertiserAction, createCampaignAction, setCampaignStatusAction } from "@/modules/advertising/actions";
import { ctr, getAdvertisingData, getCampaignStats } from "@/modules/advertising/service";
import { requirePermission } from "@/modules/auth/session";
import { listMedia } from "@/modules/media/service";

export const metadata: Metadata = { title: "Publicités" };

const STATUS = { DRAFT: "Brouillon", ACTIVE: "Active", PAUSED: "Suspendue", COMPLETED: "Terminée" };

const parseDay = (value: unknown, time: string) =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) ? new Date(`${value}T${time}Z`) : undefined;

export default async function AdvertisingPage({ searchParams }: { searchParams: Promise<{ du?: string; au?: string }> }) {
  const user = await requirePermission("advertising.manage");
  const { du, au } = await searchParams;
  const [{ advertisers, placements, campaigns }, stats, media] = await Promise.all([
    getAdvertisingData(user),
    getCampaignStats(user, parseDay(du, "00:00:00"), parseDay(au, "23:59:59")),
    listMedia(user, { take: 200 }),
  ]);
  const now = new Date();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Publicités</h1>

      <section className={panel}>
        <h2 className="mb-3 font-bold">Nouvel annonceur</h2>
        <ActionForm action={createAdvertiserAction} submitLabel="Créer l'annonceur" resetOnSuccess>
          <input name="name" aria-label="Nom de l'annonceur" placeholder="Nom de l'annonceur" required className={control} />
          <input name="contactName" aria-label="Contact" placeholder="Contact" className={control} />
          <input name="email" type="email" aria-label="E-mail du contact" placeholder="E-mail" className={control} />
          <input name="phone" aria-label="Téléphone" placeholder="Téléphone" className={control} />
        </ActionForm>
      </section>

      <section className={panel}>
        <h2 className="mb-1 font-bold">Nouvelle campagne</h2>
        <p className="mb-3 text-sm text-neutral-600">Importez d&apos;abord l&apos;image dans la page Médias.</p>
        <ActionForm action={createCampaignAction} submitLabel="Créer la campagne" resetOnSuccess>
          <input name="name" aria-label="Nom de la campagne" placeholder="Nom de la campagne" required className={control} />
          <select name="advertiserId" aria-label="Annonceur" required className={control}>
            <option value="">Annonceur…</option>
            {advertisers.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <select name="creativeMediaId" aria-label="Image publicitaire" required className={`${control} max-w-full`}>
            <option value="">Image…</option>
            {media.map((m) => <option key={m.id} value={m.id}>{m.altText}</option>)}
          </select>
          <input name="destinationUrl" type="url" aria-label="Adresse de destination" placeholder="https://…" required className={control} />
          <label className="text-sm">Du <input name="startsAt" type="date" required className={control} /></label>
          <label className="text-sm">au <input name="endsAt" type="date" required className={control} /></label>
          <fieldset className="w-full">
            <legend className="text-sm font-medium">Emplacements</legend>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {placements.map((p) => <label key={p.id} className="flex items-center gap-1"><input type="checkbox" name="placementIds" value={p.id} /> {p.name}</label>)}
            </div>
          </fieldset>
        </ActionForm>
      </section>

      <form className="flex flex-wrap items-center gap-2 text-sm">
        Statistiques du <input name="du" type="date" aria-label="Du" defaultValue={du} className={control} />
        au <input name="au" type="date" aria-label="Au" defaultValue={au} className={control} />
        <Button type="submit" variant="outline">Filtrer</Button>
      </form>

      {!campaigns.length && <p className={`${panel} text-neutral-600`}>Aucune campagne.</p>}
      {campaigns.map((campaign) => {
        const { impressions, clicks } = stats.get(campaign.id) ?? { impressions: 0, clicks: 0 };
        const state = campaign.status === "ACTIVE"
          ? campaign.startsAt > now ? "Planifiée" : campaign.endsAt <= now ? "Expirée" : "Active"
          : STATUS[campaign.status];
        return (
          <article key={campaign.id} className={`${panel} space-y-2`}>
            <h3 className="font-bold">{campaign.name} <span className="text-sm font-normal text-neutral-600">· {campaign.advertiser.name} · {state}</span></h3>
            <p className="text-sm text-neutral-600">
              Du {formatDate(campaign.startsAt)} au {formatDate(campaign.endsAt)} · {campaign.placements.map((p) => p.placement.name).join(", ")}
            </p>
            <p className="text-sm">{impressions} affichage(s) · {clicks} clic(s) · taux de clic {ctr(impressions, clicks).toFixed(2)} %</p>
            {campaign.status !== "COMPLETED" && (
              <div className="flex flex-wrap items-center gap-2">
                {campaign.status !== "ACTIVE" && <ActionButton label="Activer" action={setCampaignStatusAction.bind(null, campaign.id, "ACTIVE")} />}
                {campaign.status === "ACTIVE" && <ActionButton label="Suspendre" action={setCampaignStatusAction.bind(null, campaign.id, "PAUSED")} />}
                <ActionButton label="Terminer" confirm="Une campagne terminée ne peut pas être relancée." action={setCampaignStatusAction.bind(null, campaign.id, "COMPLETED")} />
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
