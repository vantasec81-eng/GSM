import type { Metadata } from "next";
import { Pagination } from "@/components/public/pagination";
import { formatDateTime } from "@/lib/format";
import { parsePage } from "@/lib/pagination";
import { ACTION_LABELS, listAuditLogs } from "@/modules/analytics/activity";
import { requirePermission } from "@/modules/auth/session";

export const metadata: Metadata = { title: "Journal d'audit" };

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await requirePermission("audit.read");
  const page = parsePage((await searchParams).page);
  const { items, pages } = await listAuditLogs(user, page);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Journal d&apos;audit</h1>
      <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white text-sm">
        {items.map((log) => (
          <li key={log.id} className="flex flex-wrap justify-between gap-2 p-3">
            <span><strong>{ACTION_LABELS[log.action] ?? log.action}</strong> · {log.user?.name ?? "système ou anonyme"}</span>
            <span className="break-all text-neutral-600">{log.entityType} {log.entityId?.slice(0, 8)} · {formatDateTime(log.createdAt)}</span>
          </li>
        ))}
      </ul>
      <Pagination page={page} pages={pages} href={(p) => `/admin/journal?page=${p}`} />
    </div>
  );
}
