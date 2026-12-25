import { Logo } from "@/components/shared/logo";
import { Bell } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { ROLE_LABELS } from "@/components/admin/labels";
import { NAVIGATION } from "@/components/admin/navigation";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { can } from "@/modules/auth/permissions";
import { requireUser } from "@/modules/auth/session";
import { countUnread } from "@/modules/notifications/service";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await countUnread(user.id);
  const items = NAVIGATION.filter((item) => can(user.role, item.permission)).map(({ label, href }) => ({ label, href }));

  return (
    <div className="min-h-screen bg-neutral-50 md:grid md:grid-cols-[240px_1fr]">
      <aside className="on-dark bg-neutral-900 p-4 text-white">
        <Logo className="mb-4 h-16 w-auto" />
        <AdminSidebar items={items} />
      </aside>
      <div className="min-w-0">
        <header className="flex flex-wrap items-center justify-end gap-4 border-b-4 border-brand-500 bg-white px-4 py-3">
          <Link href="/admin/notifications" className="flex items-center gap-2 text-sm font-medium underline">
            <Bell size={16} aria-hidden />
            Notifications{unread > 0 && ` (${unread})`}
          </Link>
          <p className="text-sm">
            <span className="font-semibold">{user.name}</span>
            <span className="text-neutral-600"> · {ROLE_LABELS[user.role]}</span>
          </p>
          <SignOutButton />
        </header>
        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
