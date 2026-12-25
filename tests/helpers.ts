import type { UserRole, UserStatus } from "@/generated/prisma/enums";
import { getAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const TEST_PASSWORD = "mot-de-passe-de-test-123";

export async function resetDatabase() {
  const db = getDb();
  const tables = await db.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  await db.$executeRawUnsafe(`TRUNCATE ${tables.map((t) => `"${t.tablename}"`).join(", ")} CASCADE`);
}

export async function createUser(role: UserRole, status: UserStatus = "ACTIVE") {
  const db = getDb();
  const user = await db.user.create({
    data: { name: `Test ${role}`, email: `${crypto.randomUUID()}@example.test`, role, status },
  });
  const password = await (await getAuth().$context).password.hash(TEST_PASSWORD);
  await db.account.create({ data: { userId: user.id, accountId: user.id, providerId: "credential", password } });
  return user;
}
