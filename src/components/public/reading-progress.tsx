"use client";

import { animate, scroll } from "motion";
import { useEffect, useRef } from "react";

/** Barre de progression de lecture : suit le défilement, sans animation autonome. */
export function ReadingProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    const target = bar?.closest("article");
    if (!bar || !target) return;
    return scroll(animate(bar, { transform: ["scaleX(0)", "scaleX(1)"] }, { ease: "linear" }), { target, offset: ["start start", "end end"] });
  }, []);

  return <div ref={ref} aria-hidden className="fixed inset-x-0 top-0 z-50 h-1 origin-left scale-x-0 bg-brand-500" />;
}
