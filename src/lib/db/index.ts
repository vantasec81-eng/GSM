import { PrismaPg } from "@prisma/adapter-pg";
import { getEnv } from "@/config/env";
import { PrismaClient } from "@/generated/prisma/client";
import { poolOptions } from "./options";

const globalForDb = globalThis as unknown as { db?: PrismaClient };

/** Client Prisma unique, créé à la première utilisation (pas au build). */
export function getDb(): PrismaClient {
  globalForDb.db ??= new PrismaClient({
    adapter: new PrismaPg(poolOptions(getEnv().DATABASE_URL)),
  });
  return globalForDb.db;
}
