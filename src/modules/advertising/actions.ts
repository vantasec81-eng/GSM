"use server";

import { runAction } from "@/lib/actions";
import { requireUser } from "@/modules/auth/session";
import { createAdvertiser, createCampaign, setCampaignStatus } from "./service";

export async function createAdvertiserAction(data: FormData) {
  const actor = await requireUser();
  return runAction(async () => {
    await createAdvertiser(actor, {
      name: String(data.get("name")),
      contactName: String(data.get("contactName") ?? ""),
      email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") ?? ""),
    });
    return { message: "Annonceur créé." };
  });
}

export async function createCampaignAction(data: FormData) {
  const actor = await requireUser();
  return runAction(async () => {
    // La rédaction est à l'heure de Dakar (UTC+0).
    const day = (key: string, time: string) => (data.get(key) ? `${data.get(key)}T${time}Z` : "");
    await createCampaign(actor, {
      name: String(data.get("name")),
      advertiserId: String(data.get("advertiserId")),
      creativeMediaId: String(data.get("creativeMediaId")),
      destinationUrl: String(data.get("destinationUrl")),
      startsAt: day("startsAt", "00:00:00"),
      endsAt: day("endsAt", "23:59:59"),
      placementIds: data.getAll("placementIds").map(String),
    });
    return { message: "Campagne créée en brouillon." };
  });
}

export async function setCampaignStatusAction(id: string, status: "ACTIVE" | "PAUSED" | "COMPLETED") {
  const actor = await requireUser();
  return runAction(async () => {
    await setCampaignStatus(actor, id, status);
    return { message: "Statut mis à jour." };
  });
}
