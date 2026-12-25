"use server";

import { runAction } from "@/lib/actions";
import { requireUser } from "@/modules/auth/session";
import { changeRole, inviteUser, resendInvitation, setSuspended } from "./service";

const invitationMessage = (r: { delivered: boolean; devLink?: string }) =>
  r.devLink ? `E-mail non configuré. Lien à transmettre (développement) : ${r.devLink}`
    : r.delivered ? "Invitation envoyée." : "Compte créé, mais l'e-mail n'a pas pu être envoyé. Renvoyez l'invitation.";

export async function inviteUserAction(data: FormData) {
  const actor = await requireUser();
  return runAction(async () => ({
    message: invitationMessage(await inviteUser(actor, {
      name: String(data.get("name")),
      email: String(data.get("email")),
      role: String(data.get("role")) as "JOURNALIST",
    })),
  }));
}

export async function resendInvitationAction(userId: string) {
  const actor = await requireUser();
  return runAction(async () => ({ message: invitationMessage(await resendInvitation(actor, userId)) }));
}

export async function changeRoleAction(userId: string, data: FormData) {
  const actor = await requireUser();
  return runAction(async () => {
    await changeRole(actor, userId, String(data.get("role")));
    return { message: "Rôle modifié." };
  });
}

export async function setSuspendedAction(userId: string, suspended: boolean) {
  const actor = await requireUser();
  return runAction(async () => {
    await setSuspended(actor, userId, suspended);
    return { message: suspended ? "Compte suspendu." : "Compte réactivé." };
  });
}
