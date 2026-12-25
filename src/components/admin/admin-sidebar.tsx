"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function AdminSidebar({ items }: { items: { label: string; href: string }[] }) {
  const pathname = usePathname();
  // L'entrée la plus précise l'emporte (/articles/validation avant /articles).
  const active = items
    .flatMap(({ href }) => ((pathname === href || pathname.startsWith(`${href}/`)) ? [href] : []))
    .sort((a, b) => b.length - a.length)[0];
  return (
    <nav aria-label="Navigation du back-office">
      <ul className="flex gap-1 overflow-x-auto md:flex-col">
        {items.map(({ label, href }) => (
          <li key={label} className="shrink-0">
            <Link
              href={href}
              aria-current={active === href ? "page" : undefined}
              className={cn("block rounded-md px-3 py-2 text-sm font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white", active === href && "bg-brand-500 text-white hover:bg-brand-600")}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
