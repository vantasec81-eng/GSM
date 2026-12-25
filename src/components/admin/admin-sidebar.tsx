"use client";

import {
  FileText, FolderTree, Images, LayoutDashboard, Megaphone, MessagesSquare, ScrollText, Settings, SquareCheckBig, UserRound, Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  "/admin/dashboard": LayoutDashboard,
  "/admin/articles": FileText,
  "/admin/articles/validation": SquareCheckBig,
  "/admin/categories": FolderTree,
  "/admin/medias": Images,
  "/admin/commentaires": MessagesSquare,
  "/admin/publicites": Megaphone,
  "/admin/utilisateurs": Users,
  "/admin/parametres": Settings,
  "/admin/journal": ScrollText,
  "/admin/profil": UserRound,
};

export function AdminSidebar({ items }: { items: { label: string; href: string }[] }) {
  const pathname = usePathname();
  // L'entrée la plus précise l'emporte (/articles/validation avant /articles).
  const active = items
    .flatMap(({ href }) => ((pathname === href || pathname.startsWith(`${href}/`)) ? [href] : []))
    .sort((a, b) => b.length - a.length)[0];
  return (
    <nav aria-label="Navigation du back-office">
      <ul className="flex gap-1 overflow-x-auto md:flex-col">
        {items.map(({ label, href }) => {
          const Icon = ICONS[href];
          return (
          <li key={label} className="shrink-0">
            <Link
              href={href}
              aria-current={active === href ? "page" : undefined}
              className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white", active === href && "bg-brand-500 text-white hover:bg-brand-600")}
            >
              {Icon && <Icon size={18} aria-hidden className="shrink-0" />}
              {label}
            </Link>
          </li>
          );
        })}
      </ul>
    </nav>
  );
}
