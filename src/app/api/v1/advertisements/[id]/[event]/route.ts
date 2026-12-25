import { isSameOrigin } from "@/lib/security/origin";
import { clientIp, consumeRateLimit } from "@/lib/security/rate-limit";
import { recordAdEvent } from "@/modules/advertising/service";

export async function POST(request: Request, { params }: { params: Promise<{ id: string; event: string }> }) {
  const { id, event } = await params;
  const type = event === "impression" ? "IMPRESSION" : event === "click" ? "CLICK" : null;
  const placement = new URL(request.url).searchParams.get("placement") ?? "";
  if (!type || !isSameOrigin(request)) return new Response(null, { status: 403 });
  const ip = clientIp(request.headers);
  if (!(await consumeRateLimit("ad-ip", ip, 120, 60_000))) return new Response(null, { status: 429 });
  await recordAdEvent(id, placement.slice(0, 50), type, { ip, agent: request.headers.get("user-agent") ?? "" });
  return new Response(null, { status: 204 });
}
