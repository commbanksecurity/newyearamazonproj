import { NextRequest, NextResponse } from "next/server";
import { findLiveOrder, validLiveOrderLookup } from "@/lib/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };

// This legacy URL is read-only. Only the signed Stripe event/RPC can make an
// order PAID; a customer must provide both the order reference and email.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const orderNumber = params.get("orderNumber") || params.get("order");
  const email = params.get("email");
  if (!orderNumber || !email || !validLiveOrderLookup(orderNumber, email)) {
    return NextResponse.json({ error: "Both orderNumber and email are required." }, { status: 400, headers });
  }
  try {
    const order = await findLiveOrder(orderNumber, email);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404, headers });
    return NextResponse.json({ order }, { headers });
  } catch {
    return NextResponse.json({ error: "Order lookup unavailable." }, { status: 503, headers });
  }
}
