import type { Metadata } from "next";
import { ActionButton, ActionForm } from "@/components/admin/action-form";
import { ROLE_LABELS, USER_STATUS_LABELS } from "@/components/admin/labels";
import { control, panel } from "@/components/ui/controls";
import { requirePermission } from "@/modules/auth/session";
import { changeRoleAction, inviteUserAction, resendInvitationAction, setSuspendedAction } from "@/modules/users/actions";
import { listUsers } from "@/modules/users/service";

export const metadata: Metadata = { title: "Utilisateurs" };

const roles = Object.entries(ROLE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>);

export default async function UsersPage() {
  const me = await requirePermission("users.manage");
  const users = await listUsers(me);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Utilisateurs</h1>
      <section className={panel}>
        <h2 className="mb-3 font-bold">Inviter un membre</h2>
        <ActionForm action={inviteUserAction} submitLabel="Inviter" resetOnSuccess>
          <input name="name" aria-label="Nom complet" placeholder="Nom complet" required minLength={2} className={control} />
          <input name="email" type="email" aria-label="Adresse e-mail" placeholder="Adresse e-mail" required className={control} />
          <select name="role" aria-label="Rôle" defaultValue="JOURNALIST" className={control}>{roles}</select>
        </ActionForm>
      </section>
      <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
        {users.map((user) => (
          <li key={user.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="font-semibold">{user.name}</p>
              <p className="text-sm break-all text-neutral-600">{user.email} · {USER_STATUS_LABELS[user.status]}</p>
            </div>
            {user.id === me.id ? (
              <p className="text-sm text-neutral-600">{ROLE_LABELS[user.role]} (vous)</p>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <ActionForm action={changeRoleAction.bind(null, user.id)} submitLabel="Changer le rôle">
                  <select key={user.role} name="role" aria-label={`Rôle de ${user.name}`} defaultValue={user.role} className={control}>{roles}</select>
                </ActionForm>
                {user.status === "INVITED" && <ActionButton label="Renvoyer l'invitation" action={resendInvitationAction.bind(null, user.id)} />}
                <ActionButton
                  key={user.status}
                  label={user.status === "SUSPENDED" ? "Réactiver" : "Suspendre"}
                  confirm={user.status === "SUSPENDED" ? undefined : "La personne sera déconnectée immédiatement."}
                  action={setSuspendedAction.bind(null, user.id, user.status !== "SUSPENDED")}
                />
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
