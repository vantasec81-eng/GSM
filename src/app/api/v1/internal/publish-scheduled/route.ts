import { getEnv } from "@/config/env";
import { hasValidBearer } from "@/lib/security/secret";
import { publishDueArticles } from "@/modules/editorial/service";

export async function POST(request: Request) {
  if (!hasValidBearer(request.headers.get("authorization"), getEnv().CRON_SECRET)) {
    return Response.json({ success: false, error: { code: "UNAUTHENTICATED", message: "Accès refusé" } }, { status: 401 });
  }
  return Response.json({ success: true, data: await publishDueArticles() });
}
