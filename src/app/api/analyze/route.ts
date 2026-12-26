import { NextResponse } from "next/server";
import { z } from "zod";

import { clientKey, getSessionUser, jsonError, rateLimit } from "@/lib/api/guard";
import { analyzeCall } from "@/lib/detection/call";
import { analyzeEmail } from "@/lib/detection/email";
import { analyzeUrl } from "@/lib/detection/url";
import { verdictFor } from "@/lib/detection/types";
import { checkSafeBrowsing, checkUrlReputation, threatIntelStatus } from "@/lib/threat-intel";

const schema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("url"), url: z.string().min(3).max(2048) }),
  z.object({
    kind: z.literal("email"),
    sender: z.string().max(320).optional(),
    replyTo: z.string().max(320).optional(),
    subject: z.string().max(500).optional(),
    body: z.string().min(1).max(20000),
  }),
  z.object({ kind: z.literal("call"), segments: z.array(z.object({ text: z.string().max(2000) })).min(1).max(200) }),
]);

export async function POST(request: Request) {
  const user = await getSessionUser();
  const limit = rateLimit(clientKey(request, user?.id ?? null), 30, 60_000);
  if (!limit.allowed) {
    return jsonError("Too many checks in a short time. Wait a minute and try again.", 429, {
      retryAt: new Date(limit.resetAt).toISOString(),
    });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Send a JSON body.", 400);
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return jsonError("That request was not valid.", 422, { issues: parsed.error.flatten().fieldErrors });
  }

  const data = parsed.data;

  if (data.kind === "url") {
    const result = analyzeUrl(data.url);
    if (!result.valid) return jsonError(result.error ?? "That link could not be read.", 422);

    // Optional external reputation, only when a key exists. VirusTotal stays the
    // primary source; Safe Browsing is a second opinion shown on its own line.
    const [reputation, safeBrowsing] = await Promise.all([
      checkUrlReputation(result.normalized ?? data.url),
      checkSafeBrowsing(result.normalized ?? data.url),
    ]);
    const intelligence = [...(reputation ? [reputation] : []), ...(safeBrowsing ? [safeBrowsing] : [])];
    // Parked sources never render: only what actually ran is shown.
    if (!intelligence.length) intelligence.push(...threatIntelStatus().filter((item) => !/safe browsing/i.test(item.service)));

    const score = reputation?.status === "checked" ? Math.min(100, Math.max(result.score, reputation.score ?? 0)) : result.score;
    const verdict = verdictFor(score);

    return NextResponse.json({ ...result, score, verdict, intelligence });
  }

  if (data.kind === "email") {
    // No external intelligence for an email: VirusTotal looks up links, and the
    // link inside an email is already scored by the URL model.
    const result = analyzeEmail(data);
    return NextResponse.json({ ...result });
  }

  // No external intelligence for a call either: nothing in a transcript is a link.
  const result = analyzeCall(data.segments);
  return NextResponse.json({ ...result });
}
