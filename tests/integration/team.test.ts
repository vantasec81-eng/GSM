import { beforeAll, describe, expect, it } from "vitest";
import { getAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { deleteCategory, saveCategory } from "@/modules/categories/service";
import { changeRole, inviteUser, setSuspended } from "@/modules/users/service";
import { createUser, resetDatabase } from "../helpers";

type User = Awaited<ReturnType<typeof createUser>>;
let admin: User;
let chief: User;

beforeAll(async () => {
  await resetDatabase();
  [admin, chief] = [await createUser("ADMIN"), await createUser("EDITOR_IN_CHIEF")];
});

const post = (path: string, body: object) =>
  getAuth().handler(new Request(`http://localhost:3000/api/auth${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: "http://localhost:3000" },
    body: JSON.stringify(body),
  }));

describe("équipe", () => {
  it("réserve la gestion des comptes à l'administrateur et interdit de se modifier", async () => {
    await expect(inviteUser(chief, { name: "Test", email: "a@example.test", role: "ADMIN" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(changeRole(admin, admin.id, "JOURNALIST")).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(setSuspended(admin, admin.id, true)).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("invite, active par le lien à usage unique, puis suspend en révoquant la session", async () => {
    const { id, devLink } = await inviteUser(admin, { name: "Awa Test", email: "Awa@Example.test", role: "JOURNALIST" });
    const token = new URL(devLink!).searchParams.get("token")!;
    const newPassword = "phrase-de-passe-invitee-1";
    expect((await post("/reset-password", { token, newPassword })).status).toBe(200);
    expect((await post("/reset-password", { token, newPassword })).ok).toBe(false);
    expect((await post("/sign-in/email", { email: "awa@example.test", password: newPassword })).status).toBe(200);
    expect((await getDb().user.findUniqueOrThrow({ where: { id } })).status).toBe("ACTIVE");

    await setSuspended(admin, id, true);
    expect(await getDb().session.count({ where: { userId: id } })).toBe(0);
    expect((await post("/sign-in/email", { email: "awa@example.test", password: newPassword })).ok).toBe(false);
    await setSuspended(admin, id, false);
    expect((await getDb().user.findUniqueOrThrow({ where: { id } })).status).toBe("ACTIVE");
  });

  it("ne supprime pas une catégorie utilisée", async () => {
    await saveCategory(chief, { name: "Région", description: "", position: 1, isActive: true });
    const category = await getDb().category.findUniqueOrThrow({ where: { slug: "region" } });
    await getDb().article.create({ data: { title: "T", slug: "t", content: [], authorId: admin.id, categoryId: category.id } });
    await expect(deleteCategory(chief, category.id)).rejects.toMatchObject({ code: "CONFLICT" });
  });
});
