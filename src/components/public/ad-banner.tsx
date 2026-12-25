"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";

type Props = { campaignId: string; placement: string; href: string; src: string; alt: string; width?: number; height?: number };

export function AdBanner({ campaignId, placement, href, src, alt, width, height }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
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

  return (
    <a ref={ref} href={href} target="_blank" rel="sponsored noopener noreferrer" onClick={() => navigator.sendBeacon(endpoint("click"))} className="block">
      <img src={src} alt={alt} width={width} height={height} className="mx-auto h-auto max-h-64 w-auto max-w-full" />
    </a>
  );
}
