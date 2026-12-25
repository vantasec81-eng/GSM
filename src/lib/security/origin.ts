import { getEnv } from "@/config/env";

/** Refuse les requêtes d'écriture venant d'un autre site. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(getEnv().BETTER_AUTH_URL).origin;
}
