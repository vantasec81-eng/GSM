"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [status, setStatus] = useState("");
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    ["WhatsApp", `https://wa.me/?text=${t}%20${u}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ["X", `https://twitter.com/intent/tweet?text=${t}&url=${u}`],
  ];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-semibold">Partager</span>
      {links.map(([label, href]) => (
        <Button key={label} asChild variant="outline" size="sm">
          <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>
        </Button>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() =>
        navigator.clipboard.writeText(url).then(() => setStatus("Lien copié"), () => setStatus("Copie impossible"))}>
        Copier le lien
      </Button>
      <span role="status" className="text-sm text-neutral-600">{status}</span>
    </div>
  );
}
