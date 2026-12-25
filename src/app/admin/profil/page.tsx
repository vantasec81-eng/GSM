import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/admin/action-form";
import { panel, textarea } from "@/components/ui/controls";
import { requireUser } from "@/modules/auth/session";
import { listMedia } from "@/modules/media/service";
import { saveProfileAction } from "@/modules/profiles/actions";
import { getOwnProfile } from "@/modules/profiles/service";
import { PhotoField } from "./photo-field";

export const metadata: Metadata = { title: "Mon profil" };

export default async function ProfilePage() {
  const user = await requireUser();
  const [profile, media] = await Promise.all([getOwnProfile(user.id), listMedia(user, { take: 200 })]);
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-bold">Mon profil public</h1>
      {profile?.isPublic && <Link href={`/journaliste/${profile.slug}`} className="text-sm text-brand-500 underline">Voir ma page</Link>}
      <ActionForm action={saveProfileAction} submitLabel="Enregistrer" className={`${panel} space-y-3`}>
        <label className="block text-sm font-medium">
          Biographie
          <textarea name="biography" rows={5} maxLength={1000} defaultValue={profile?.biography ?? ""} className={`${textarea} mt-1`} />
        </label>
        <PhotoField initial={profile?.photoMediaId ?? ""} media={media} />
        <label className="flex items-center gap-2 text-sm">
          <input name="isPublic" type="checkbox" defaultChecked={profile?.isPublic ?? false} /> Afficher ma page publique
        </label>
      </ActionForm>
    </div>
  );
}
