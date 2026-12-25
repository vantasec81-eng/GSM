import { isSameOrigin } from "@/lib/security/origin";
import { clientIp, consumeRateLimit } from "@/lib/security/rate-limit";
import { recordView } from "@/modules/analytics/views";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  const ip = clientIp(request.headers);
  if (!(await consumeRateLimit("view-ip", ip, 120, 60_000))) return new Response(null, { status: 429 });
  await recordView((await params).slug.slice(0, 200), { ip, agent: request.headers.get("user-agent") ?? "" });
  return new Response(null, { status: 204 });
}
