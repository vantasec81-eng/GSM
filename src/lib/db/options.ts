/**
 * Le pilote Prisma envoie les dates en UTC sans indication de fuseau : la session
 * PostgreSQL doit être en UTC, sinon les colonnes TIMESTAMPTZ sont décalées.
 */
export const poolOptions = (connectionString: string | undefined) => ({ connectionString, options: "-c timezone=UTC" });
