"use client";

/* eslint-disable @next/next/no-img-element */
import { animate, inView } from "motion";
import { useEffect, useRef } from "react";

type Props = { campaignId: string; placement: string; href: string; src: string; alt: string; width?: number; height?: number };

export function AdBanner({ campaignId, placement, href, src, alt, width, height }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const frame = useRef<HTMLSpanElement>(null);
  const shine = useRef<HTMLSpanElement>(null);
  const endpoint = (event: string) => `/api/v1/advertisements/${campaignId}/${event}?placement=${placement}`;

  // L'affichage n'est compté que lorsque la bannière est réellement visible.
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      navigator.sendBeacon(`/api/v1/advertisements/${campaignId}/impression?placement=${placement}`);
      observer.disconnect();
    }, { threshold: 0.5 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [campaignId, placement]);

  // Entrée, puis reflet et léger zoom répétés, uniquement tant que la bannière est à l'écran.
  useEffect(() => {
    const node = frame.current;
    const light = shine.current;
    if (!node || !light || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let entered = false;
    return inView(node, () => {
      if (!entered) {
        entered = true;
        animate(node, { opacity: [0, 1], transform: ["translateY(20px) scale(0.96)", "translateY(0px) scale(1)"] }, { duration: 0.6, ease: "easeOut" });
      }
      const loops = [
        animate(light, { transform: ["translateX(-150%) skewX(-20deg)", "translateX(450%) skewX(-20deg)"] }, { duration: 1.1, delay: 1, repeat: Infinity, repeatDelay: 3.5, ease: "easeInOut" }),
        animate(node.firstElementChild as HTMLElement, { transform: ["scale(1)", "scale(1.04)", "scale(1)"] }, { duration: 1.4, delay: 2.4, repeat: Infinity, repeatDelay: 3.2, ease: "easeInOut" }),
      ];
      return () => loops.forEach((loop) => loop.stop());
    }, { amount: 0.4 });
  }, []);

  return (
    <a ref={ref} href={href} target="_blank" rel="sponsored noopener noreferrer" onClick={() => navigator.sendBeacon(endpoint("click"))} className="block">
      <span ref={frame} className="relative mx-auto block w-fit max-w-full overflow-hidden rounded-lg shadow-md transition-shadow hover:shadow-lg">
        <img src={src} alt={alt} width={width} height={height} className="block h-auto max-h-64 w-auto max-w-full" />
        <span ref={shine} aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-1/4 -translate-x-[150%] bg-linear-to-r from-transparent via-white/50 to-transparent" />
      </span>
    </a>
  );
}
