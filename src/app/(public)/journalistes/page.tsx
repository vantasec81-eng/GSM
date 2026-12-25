/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { mediaUrl } from "@/modules/media/constants";
import { listPublicProfiles } from "@/modules/profiles/service";

export const metadata: Metadata = { title: "La rédaction", alternates: { canonical: "/journalistes" } };

export default async function JournalistsPage() {
  const profiles = await listPublicProfiles();
  return (
    <>
      <h1 className="text-4xl font-extrabold">La rédaction</h1>
      {!profiles.length && <p className="mt-6 text-neutral-600">Aucun profil publié pour le moment.</p>}
      <ul className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {profiles.map((p) => (
          <li key={p.slug}>
            <Link href={`/journaliste/${p.slug}`} className="block break-words transition duration-150 hover:-translate-y-1 hover:text-brand-500">
              {p.photoMediaId && <img src={mediaUrl(p.photoMediaId)} alt="" className="mb-3 aspect-square w-full rounded-lg object-cover" />}
              <span className="text-lg font-bold">{p.user.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
