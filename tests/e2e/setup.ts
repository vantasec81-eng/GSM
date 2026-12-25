import { getDb } from "@/lib/db";
import { createUser, resetDatabase } from "../helpers";

async function main() {
  if (!new URL(process.env.DATABASE_URL ?? "").pathname.endsWith("_test")) throw new Error("Base _test exigée");
  await resetDatabase();
  for (const [role, email] of [["ADMIN", "admin@example.test"], ["JOURNALIST", "journaliste@example.test"], ["EDITOR_IN_CHIEF", "chef@example.test"]] as const) {
    const user = await createUser(role);
    await getDb().user.update({ where: { id: user.id }, data: { email } });
  }
  await getDb().category.create({ data: { name: "Politique", slug: "politique" } });
  await getDb().adPlacement.create({ data: { code: "HOME_HERO", name: "Accueil — bannière principale" } });
  await getDb().$disconnect();
}
main();
