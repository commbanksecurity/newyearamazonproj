import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { FLOW, paidSandboxSession, sandboxStripe, tokenHash } from "@/lib/sandbox-checkout";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const stripe = sandboxStripe();
  if (!stripe) return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  try {
    const { sessionId, token } = await request.json();
    if (typeof sessionId !== "string" || !/^cs_test_[A-Za-z0-9]+$/.test(sessionId) ||
        typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const hash = session.metadata?.owner_token_hash || "";
    if (session.livemode || session.metadata?.flow !== FLOW ||
        !/^[a-f0-9]{64}$/.test(hash) ||
        !timingSafeEqual(Buffer.from(hash), Buffer.from(tokenHash(token)))) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({
      verified: paidSandboxSession(session) && session.metadata?.webhook_verified === "true",
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  }
}
