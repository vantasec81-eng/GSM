import "server-only";
import { createHmac } from "node:crypto";
import { getEnv } from "@/config/env";

/** Empreinte non réversible : aucune adresse IP n'est conservée. */
export function fingerprint(...parts: string[]) {
  return createHmac("sha256", getEnv().BETTER_AUTH_SECRET).update(parts.join("\u0000")).digest("hex").slice(0, 32);
}
