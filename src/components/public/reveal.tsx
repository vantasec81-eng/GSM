"use client";

import { animate, inView } from "motion";
import { useEffect, useRef } from "react";

/**
 * Apparition au défilement. Le contenu est visible par défaut (sans JavaScript aussi) :
 * seuls les éléments encore sous l'écran sont masqués puis révélés.
 */
export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < window.innerHeight) return;
    const reset = () => {
      node.style.opacity = "";
      node.style.transform = "";
    };
    node.style.opacity = "0";
    const stop = inView(node, () => {
      animate(node, { opacity: [0, 1], transform: ["translateY(24px)", "translateY(0px)"] }, { duration: 0.45, delay, ease: "easeOut" }).then(reset);
      stop();
    }, { amount: 0.1 });
    return () => {
      stop();
      reset();
    };
  }, [delay]);

  return <div ref={ref} className={className}>{children}</div>;
}
