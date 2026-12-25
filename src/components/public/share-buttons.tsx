"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";
import { SocialIcon } from "@/components/public/social-icon";
import { Button } from "@/components/ui/button";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [status, setStatus] = useState("");
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    ["WhatsApp", `https://wa.me/?text=${t}%20${u}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ["X", `https://twitter.com/intent/tweet?text=${t}&url=${u}`],
  ] as const;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-semibold">Partager</span>
      {links.map(([label, href]) => (
        <Button key={label} asChild variant="outline" size="sm">
          <a href={href} target="_blank" rel="noopener noreferrer">
            <SocialIcon name={label} />
            <span className={label === "X" ? "sr-only" : undefined}>{label}</span>
          </a>
        </Button>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() =>
        navigator.clipboard.writeText(url).then(() => setStatus("Lien copié"), () => setStatus("Copie impossible"))}>
        {status === "Lien copié" ? <Check size={16} aria-hidden /> : <Link2 size={16} aria-hidden />}
        Copier le lien
      </Button>
      <span role="status" className="text-sm text-neutral-600">{status}</span>
    </div>
  );
}
