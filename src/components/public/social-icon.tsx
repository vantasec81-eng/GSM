import { siFacebook, siInstagram, siWhatsapp, siX, siYoutube } from "simple-icons";

const ICONS = { Facebook: siFacebook, Instagram: siInstagram, WhatsApp: siWhatsapp, X: siX, YouTube: siYoutube };

export type SocialName = keyof typeof ICONS;

/** Logo officiel d'un réseau social. Décoratif : le nom accessible est porté par le lien. */
export function SocialIcon({ name, className = "size-4" }: { name: SocialName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`shrink-0 fill-current ${className}`}>
      <path d={ICONS[name].path} />
    </svg>
  );
}
