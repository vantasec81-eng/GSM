import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await getDb().$queryRaw`SELECT 1`;
    return Response.json({ status: "ok" });
  } catch (error) {
    // Visible dans les journaux du conteneur ; jamais renvoyé au visiteur.
    console.error("[health]", error instanceof Error ? error.message : error);
    return Response.json({ status: "indisponible" }, { status: 503 });
  }
}
