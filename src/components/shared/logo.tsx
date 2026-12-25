import Image from "next/image";
import logo from "../../../public/images/logo.png";

export function Logo({ className }: { className?: string }) {
  return <Image src={logo} alt="GSM — Groupe Safen Médias" className={className} sizes="240px" priority />;
}
