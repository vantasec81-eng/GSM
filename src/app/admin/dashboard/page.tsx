import type { Metadata } from "next";
import { formatDateTime } from "@/lib/format";
import { ACTION_LABELS, getRecentActivity } from "@/modules/analytics/activity";
import { getDashboardMetrics } from "@/modules/analytics/dashboard";
import { requirePermission } from "@/modules/auth/session";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function DashboardPage() {
  const user = await requirePermission("dashboard.view");
  const [metrics, activity] = await Promise.all([getDashboardMetrics(user), getRecentActivity(user)]);
  const cards = [
    ["Brouillons", metrics.drafts],
    ["En attente de validation", metrics.submitted],
    ["Programmés", metrics.scheduled],
    ["Publiés", metrics.published],
    ["Commentaires en attente", metrics.pendingComments],
  ].filter((card): card is [string, number] => card[1] !== null);

  return (
    <>
      <h1 className="text-2xl font-bold">Tableau de bord</h1>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-lg border border-neutral-200 bg-white p-4">
            <dt className="text-sm text-neutral-600">{label}</dt>
            <dd className="mt-2 text-3xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <section className="mt-8 max-w-3xl" aria-labelledby="activite">
        <h2 id="activite" className="mb-3 text-lg font-bold">Activité récente</h2>
        {!activity.length && <p className="text-neutral-600">Aucune activité.</p>}
        <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white text-sm empty:hidden">
          {activity.map((a) => (
            <li key={a.id} className="flex flex-wrap justify-between gap-2 p-3">
              <span>{ACTION_LABELS[a.action] ?? a.action}{a.user && ` · ${a.user.name}`}</span>
              <time className="text-neutral-600">{formatDateTime(a.createdAt)}</time>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
