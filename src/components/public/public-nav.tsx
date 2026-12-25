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
    <nav aria-label="Rubriques" className="bg-brand-500 text-white">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6 lg:px-8">
        <button type="button" className="flex items-center gap-2 py-3 text-sm font-bold uppercase lg:hidden" aria-expanded={open} aria-controls="rubriques" onClick={() => setOpen(!open)}>
          {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />} Rubriques
        </button>
        <ul id="rubriques" className={cn("flex-col pb-2 lg:flex lg:flex-row lg:flex-wrap lg:pb-0", open ? "flex" : "hidden")}>
          {items.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)} aria-current={pathname === href ? "page" : undefined}
                className={cn("block px-3 py-2 text-sm font-bold uppercase hover:bg-brand-700 lg:py-3", pathname === href && "bg-neutral-900 hover:bg-neutral-900")}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
