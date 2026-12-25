import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton } from "@/components/admin/action-form";
import { panel } from "@/components/ui/controls";
import { formatDateTime } from "@/lib/format";
import { requireUser } from "@/modules/auth/session";
import { markReadAction } from "@/modules/notifications/actions";
import { listNotifications } from "@/modules/notifications/service";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const user = await requireUser();
  const notifications = await listNotifications(user.id);
  return (
    <div className="max-w-3xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Notifications</h1>
        {notifications.some((n) => !n.isRead) && <ActionButton label="Tout marquer comme lu" action={markReadAction.bind(null, undefined)} />}
      </div>
      {!notifications.length && <p className={`${panel} text-neutral-600`}>Aucune notification.</p>}
      {notifications.map((n) => (
        <article key={n.id} className={`${panel} flex flex-wrap items-center justify-between gap-2`}>
          <div>
            <p className={n.isRead ? "" : "font-bold"}>{n.title}{!n.isRead && <span className="sr-only"> (non lue)</span>}</p>
            <p className="text-sm text-neutral-600">{n.message} · {formatDateTime(n.createdAt)}</p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            {n.resourceType === "Article" && n.resourceId && <Link href={`/admin/articles/${n.resourceId}`} className="underline">Ouvrir</Link>}
            {n.type === "COMMENT_PENDING" && <Link href="/admin/commentaires" className="underline">Voir les commentaires</Link>}
            {!n.isRead && <ActionButton label="Marquer comme lue" action={markReadAction.bind(null, n.id)} />}
          </div>
        </article>
      ))}
    </div>
  );
}
