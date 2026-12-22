import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getProductById } from "@/lib/products";
import { FLOW, getAudRate, sandboxStripe, tokenHash } from "@/lib/sandbox-checkout";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const stripe = sandboxStripe();
  const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ||
    process.env.STRIPE_PUBLISHABLE_KEY;
  if (!stripe || !publishableKey?.startsWith("pk_test_") ||
      !process.env.STRIPE_WEBHOOK_SECRET?.startsWith("whsec_")) {
    return NextResponse.json({ error: "Checkout is temporarily unavailable." }, { status: 503 });
  }

  try {
    const { items } = await request.json();
    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return NextResponse.json({ error: "Select items first." }, { status: 400 });
    }
    // Read existing USD prices only. Never create production orders in sandbox.
    let subtotal = 0;
    const quotedItems: { id: string; name: string; image: string; quantity: number; unitMinor: number }[] = [];
    for (const item of items) {
      if (typeof item?.productId !== "string" || item.productId.length > 128 ||
          !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) {
        return NextResponse.json({ error: "Invalid item quantity." }, { status: 400 });
      }
      const product = await getProductById(item.productId);
      const unit = Math.round(Number(product?.price) * 100);
      if (!product || !Number.isSafeInteger(unit) || unit <= 0) {
        return NextResponse.json({ error: "Item unavailable." }, { status: 400 });
      }
      subtotal += unit * item.quantity;
      quotedItems.push({ id: product.id, name: product.name, image: product.image_url,
        quantity: item.quantity, unitMinor: unit });
    }
    // Existing checkout calculation, for test simulation only.
    const delivery = subtotal >= 10000 ? 0 : 599;
    const simulatedTax = Math.round(subtotal * 0.08);
    const usdMinor = subtotal + delivery + simulatedTax;
    const { rate, date } = await getAudRate();
    const audMinor = Math.round(usdMinor * rate);
    if (!Number.isSafeInteger(audMinor) || audMinor < 50 || audMinor > 99999999) {
      return NextResponse.json({ error: "Invalid checkout amount." }, { status: 400 });
    }

    const token = randomBytes(32).toString("hex");
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      ui_mode: "embedded",
      redirect_on_completion: "never",
      payment_method_types: ["card"],
      adaptive_pricing: { enabled: false },
      line_items: [{ price_data: {
        currency: "aud",
        product_data: { name: "Ozzy Buys sandbox checkout — no goods supplied" },
        unit_amount: audMinor,
      }, quantity: 1 }],
      metadata: {
        flow: FLOW, aud_total_minor: String(audMinor),
        usd_total_minor: String(usdMinor), fx_rate: String(rate),
        fx_date: date, owner_token_hash: tokenHash(token),
      },
      expires_at: Math.floor(Date.now() / 1000) + 3600,
    });
    if (session.livemode || !session.client_secret || session.currency !== "aud" ||
        session.amount_total !== audMinor) {
      throw new Error("Invalid sandbox session");
    }

    return NextResponse.json({
      clientSecret: session.client_secret, publishableKey, sessionId: session.id,
      token, usdMinor, audMinor, rate, date,
      subtotalMinor: subtotal, deliveryMinor: delivery, taxMinor: simulatedTax, items: quotedItems,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not start sandbox checkout. Please try again." }, { status: 503 });
  }
}
