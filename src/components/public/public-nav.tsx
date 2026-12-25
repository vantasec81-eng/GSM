"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function PublicNav({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <nav aria-label="Rubriques" className="on-dark sticky top-0 z-40 bg-brand-500 text-white shadow-md">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6 lg:px-8">
        <button type="button" className="flex min-h-11 w-full items-center gap-2 py-3 text-sm font-bold uppercase lg:hidden" aria-expanded={open} aria-controls="rubriques" onClick={() => setOpen(!open)}>
          {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />} Rubriques
        </button>
        <ul id="rubriques" className={cn("max-h-[70vh] grid-cols-2 gap-1 overflow-y-auto pb-3 lg:flex lg:max-h-none lg:flex-wrap lg:gap-0 lg:overflow-visible lg:pb-0", open ? "grid animate-rise lg:animate-none" : "hidden")}>
          {items.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)} aria-current={pathname === href ? "page" : undefined}
                className={cn("block px-3 py-3 text-sm font-bold break-words uppercase transition-colors hover:bg-brand-700", pathname === href && "bg-neutral-900 hover:bg-neutral-900")}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
