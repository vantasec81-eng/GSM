import "server-only";
import { getDb } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export type AuditEntry = {
  userId: string | null;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Prisma.InputJsonValue;
};

/** Passer le client de transaction pour lier l'audit à l'opération métier. */
export async function writeAudit(entry: AuditEntry, client: Prisma.TransactionClient = getDb()) {
  await client.auditLog.create({ data: entry });
}
