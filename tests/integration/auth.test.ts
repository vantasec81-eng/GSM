import { beforeAll, describe, expect, it } from "vitest";
import { getAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { createUser, resetDatabase, TEST_PASSWORD } from "../helpers";

beforeAll(resetDatabase);

const post = (path: string, body: object) =>
  getAuth().handler(
    new Request(`http://localhost:3000/api/auth${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: "http://localhost:3000" },
      body: JSON.stringify(body),
    }),
  );

describe("authentification", () => {
  it("refuse l'inscription publique", async () => {
    const res = await post("/sign-up/email", { name: "Intrus", email: "intrus@example.test", password: TEST_PASSWORD });
    expect(res.ok).toBe(false);
    expect(await getDb().user.count({ where: { email: "intrus@example.test" } })).toBe(0);
  });

  it("connecte un compte actif avec un cookie HttpOnly et l'audite", async () => {
    const user = await createUser("JOURNALIST");
    const res = await post("/sign-in/email", { email: user.email, password: TEST_PASSWORD });
    expect(res.status).toBe(200);
    expect(res.headers.get("set-cookie")).toMatch(/HttpOnly/i);
    expect(await getDb().auditLog.count({ where: { userId: user.id, action: "auth.login" } })).toBe(1);
  });

  it.each(["SUSPENDED", "INVITED"] as const)("refuse un compte %s", async (status) => {
    const user = await createUser("JOURNALIST", status);
    const res = await post("/sign-in/email", { email: user.email, password: TEST_PASSWORD });
    expect(res.ok).toBe(false);
    expect(await getDb().session.count({ where: { userId: user.id } })).toBe(0);
  });

  it("n'accepte pas un rôle envoyé par le navigateur", async () => {
    const user = await createUser("JOURNALIST");
    const login = await post("/sign-in/email", { email: user.email, password: TEST_PASSWORD });
    const cookie = login.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
    await getAuth().handler(
      new Request("http://localhost:3000/api/auth/update-user", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "http://localhost:3000", cookie },
        body: JSON.stringify({ role: "ADMIN", status: "ACTIVE" }),
      }),
    );
    expect((await getDb().user.findUniqueOrThrow({ where: { id: user.id } })).role).toBe("JOURNALIST");
  });

  it("active un compte invité via la réinitialisation, avec un lien à usage unique", async () => {
    const user = await createUser("JOURNALIST", "INVITED");
    await post("/request-password-reset", { email: user.email, redirectTo: "/reinitialiser-mot-de-passe" });
    const verification = await getDb().verification.findFirstOrThrow({ where: { value: user.id } });
    const token = verification.identifier.replace("reset-password:", "");
    const newPassword = "un-nouveau-mot-de-passe-42";

    expect((await post("/reset-password", { token, newPassword })).status).toBe(200);
    expect((await getDb().user.findUniqueOrThrow({ where: { id: user.id } })).status).toBe("ACTIVE");
    expect((await post("/sign-in/email", { email: user.email, password: newPassword })).status).toBe(200);
    expect((await post("/reset-password", { token, newPassword })).ok).toBe(false);
  });
});
