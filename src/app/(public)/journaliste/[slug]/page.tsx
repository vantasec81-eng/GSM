/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleGrid } from "@/components/public/article-card";
import { listAuthorArticles } from "@/modules/articles/public";
import { mediaUrl } from "@/modules/media/constants";
import { getPublicProfile } from "@/modules/profiles/service";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = await getPublicProfile((await params).slug);
  return profile ? { title: profile.user.name, alternates: { canonical: `/journaliste/${profile.slug}` } } : {};
}

export default async function JournalistPage({ params }: Props) {
  const profile = await getPublicProfile((await params).slug);
  if (!profile) notFound();
  const articles = await listAuthorArticles(profile.userId);
  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        {profile.photoMediaId && <img src={mediaUrl(profile.photoMediaId)} alt="" className="size-24 rounded-full object-cover" />}
        <h1 className="text-4xl font-extrabold">{profile.user.name}</h1>
      </div>
      {profile.biography && <p className="mt-4 max-w-2xl whitespace-pre-line text-neutral-700">{profile.biography}</p>}
      <h2 className="mt-10 mb-4 text-2xl font-bold">Ses articles</h2>
      {articles.length ? <ArticleGrid articles={articles} /> : <p className="text-neutral-600">Aucun article publié.</p>}
    </>
  );
}
