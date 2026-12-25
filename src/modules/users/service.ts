import "server-only";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { getEnv } from "@/config/env";
import { getAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { emailIsSimulated, sendEmail } from "@/lib/email";
import { AppError } from "@/lib/errors";
import { writeAudit } from "@/modules/analytics/audit";
import { assertCan } from "@/modules/auth/assert";
import type { Actor } from "@/modules/auth/permissions";

const INVITATION_TTL_MS = 72 * 60 * 60 * 1000;
const roleSchema = z.enum(["ADMIN", "EDITOR_IN_CHIEF", "JOURNALIST"]);
const inviteSchema = z.object({
  name: z.string().trim().min(2, "Nom trop court").max(100),
  email: z.email("Adresse e-mail invalide").toLowerCase(),
  role: roleSchema,
});

export function listUsers(actor: Actor) {
  assertCan(actor, "users.manage");
  return getDb().user.findMany({
    orderBy: [{ name: "asc" }, { id: "asc" }],
    select: { id: true, name: true, email: true, role: true, status: true },
  });
}

/** Lien à usage unique, valable 72 h, consommé par la page de définition du mot de passe. */
async function sendInvitation(user: { id: string; name: string; email: string }) {
  const token = randomBytes(32).toString("base64url");
  await getDb().verification.deleteMany({ where: { value: user.id } });
  const context = await getAuth().$context;
  await context.internalAdapter.createVerificationValue({
    identifier: `reset-password:${token}`,
    value: user.id,
    expiresAt: new Date(Date.now() + INVITATION_TTL_MS),
  });
  const link = `${getEnv().BETTER_AUTH_URL.replace(/\/+$/, "")}/reinitialiser-mot-de-passe?token=${token}`;
  const delivered = await sendEmail({
    to: user.email,
    subject: "GSM — Invitation à rejoindre la rédaction",
    text: `Bonjour ${user.name},\n\nUn compte vient d'être créé pour vous. Définissez votre mot de passe (lien valable 72 heures) :\n${link}`,
  });
  // Sans service d'envoi (développement ou essai), le lien est rendu à l'administrateur.
  return { delivered, devLink: emailIsSimulated() ? link : undefined };
}

export async function inviteUser(actor: Actor, input: z.input<typeof inviteSchema>) {
  assertCan(actor, "users.manage");
  const data = inviteSchema.parse(input);
  if (await getDb().user.findUnique({ where: { email: data.email } })) throw new AppError("CONFLICT", "Un compte existe déjà pour cette adresse");
  const user = await getDb().user.create({ data: { ...data, status: "INVITED" } });
  await writeAudit({ userId: actor.id, action: "user.invite", entityType: "User", entityId: user.id, metadata: { role: data.role } });
  return { id: user.id, ...(await sendInvitation(user)) };
}

async function findOther(actor: Actor, userId: string) {
  assertCan(actor, "users.manage");
  if (actor.id === userId) throw new AppError("FORBIDDEN", "Vous ne pouvez pas modifier votre propre rôle ou statut");
  const user = await getDb().user.findUnique({ where: { id: z.uuid().parse(userId) }, include: { accounts: { select: { password: true } } } });
  if (!user) throw new AppError("NOT_FOUND", "Compte introuvable");
  return user;
}

export async function resendInvitation(actor: Actor, userId: string) {
  const user = await findOther(actor, userId);
  if (user.status !== "INVITED") throw new AppError("CONFLICT", "Ce compte est déjà activé ou suspendu");
  return sendInvitation(user);
}

export async function changeRole(actor: Actor, userId: string, role: string) {
  const user = await findOther(actor, userId);
  const next = roleSchema.parse(role);
  await getDb().$transaction(async (tx) => {
    await tx.user.update({ where: { id: user.id }, data: { role: next } });
    await writeAudit({ userId: actor.id, action: "user.role_change", entityType: "User", entityId: user.id, metadata: { from: user.role, to: next } }, tx);
  });
}

export async function setSuspended(actor: Actor, userId: string, suspended: boolean) {
  const user = await findOther(actor, userId);
  const activated = user.accounts.some((a) => a.password);
  const status = suspended ? "SUSPENDED" : activated ? "ACTIVE" : "INVITED";
  await getDb().$transaction(async (tx) => {
    await tx.user.update({ where: { id: user.id }, data: { status } });
    if (suspended) {
      // Révocation immédiate des sessions et des liens en attente.
      await tx.session.deleteMany({ where: { userId: user.id } });
      await tx.verification.deleteMany({ where: { value: user.id } });
    }
    await writeAudit({ userId: actor.id, action: suspended ? "user.suspend" : "user.reactivate", entityType: "User", entityId: user.id }, tx);
  });
}
