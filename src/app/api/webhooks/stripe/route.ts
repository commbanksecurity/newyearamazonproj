import { NextRequest, NextResponse } from "next/server";
import { FLOW, paidSandboxSession, sandboxStripe } from "@/lib/sandbox-checkout";
import type Stripe from "stripe";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const stripe = sandboxStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret?.startsWith("whsec_")) {
    return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  }
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
  if (event.livemode) return NextResponse.json({ error: "Live events disabled" }, { status: 400 });

  if (event.type === "checkout.session.completed") {
    const data = event.data.object as Stripe.Checkout.Session;
    if (data.metadata?.flow === FLOW) {
      try {
        const session = await stripe.checkout.sessions.retrieve(data.id);
        if (!paidSandboxSession(session)) {
          return NextResponse.json({ error: "Payment not verified" }, { status: 409 });
        }
        if (session.metadata?.webhook_verified !== "true") {
          await stripe.checkout.sessions.update(session.id, {
            metadata: { webhook_verified: "true" },
          });
        }
      } catch {
        return NextResponse.json({ error: "Retry later" }, { status: 503 });
      }
    }
  }
  // Success marker lets the relay reject proxy-level HTML responses.
  return NextResponse.json({ received: true });
}
