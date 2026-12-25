import "server-only";
import { z } from "zod";
import { getEnv } from "@/config/env";
import type { Prisma } from "@/generated/prisma/client";
import type { NotificationType, UserRole } from "@/generated/prisma/enums";
import { getDb } from "@/lib/db";
import { sendEmail } from "@/lib/email";

type Message = { type: NotificationType; title: string; message: string; resourceType?: string; resourceId?: string };
type Options = { tx?: Prisma.TransactionClient; exceptUserId?: string; email?: boolean };

/** Notification interne, et e-mail mis en file dans la même transaction. */
async function notify(where: Prisma.UserWhereInput, message: Message, { tx, exceptUserId, email }: Options = {}) {
  const db = tx ?? getDb();
  const users = await db.user.findMany({
    where: { ...where, status: "ACTIVE", ...(exceptUserId && { NOT: { id: exceptUserId } }) },
    select: { id: true, email: true },
  });
  await db.notification.createMany({ data: users.map((u) => ({ userId: u.id, ...message })) });
  if (email) {
    const link = `${getEnv().BETTER_AUTH_URL.replace(/\/+$/, "")}/admin/notifications`;
    await db.outbox.createMany({
      data: users.map((u) => ({ recipient: u.email, subject: `GSM — ${message.title}`, body: `${message.message}\n\n${link}` })),
    });
  }
}

export const notifyRoles = (roles: UserRole[], message: Message, options?: Options) => notify({ role: { in: roles } }, message, options);
export const notifyUser = (userId: string, message: Message, options?: Options) => notify({ id: userId }, message, options);

/** Envoie les e-mails en attente. Chaque ligne est réservée avant envoi pour éviter les doublons. */
export async function processOutbox(now = new Date()) {
  const db = getDb();
  const due = await db.outbox.findMany({ where: { sentAt: null, attempts: { lt: 5 }, nextAttemptAt: { lte: now } }, orderBy: { createdAt: "asc" }, take: 50 });
  let sent = 0;
  for (const item of due) {
    const retry = new Date(now.getTime() + 2 ** item.attempts * 5 * 60_000);
    const { count } = await db.outbox.updateMany({
      where: { id: item.id, attempts: item.attempts, sentAt: null },
      data: { attempts: { increment: 1 }, nextAttemptAt: retry },
    });
    if (!count) continue;
    if (await sendEmail({ to: item.recipient, subject: item.subject, text: item.body })) {
      await db.outbox.update({ where: { id: item.id }, data: { sentAt: new Date() } });
      sent += 1;
    }
  }
  return { sent };
}

export function listNotifications(userId: string) {
  return getDb().notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 100 });
}

export function countUnread(userId: string) {
  return getDb().notification.count({ where: { userId, isRead: false } });
}

/** Toujours limité à l'utilisateur connecté. */
export async function markRead(userId: string, id?: string) {
  await getDb().notification.updateMany({ where: { userId, ...(id && { id: z.uuid().parse(id) }) }, data: { isRead: true } });
}
