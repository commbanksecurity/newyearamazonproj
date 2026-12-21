import { NextRequest, NextResponse } from "next/server";
import {
  getOrderByNumber,
  getOrderBySessionId,
  markOrderPaidBySessionId,
} from "@/lib/orders";
import { getStripe } from "@/lib/stripe";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const sessionId = sp.get("session_id");
    const orderNumber = sp.get("order");

    if (sessionId) {
      const stripe = getStripe();
      if (stripe) {
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        if (session.payment_status === "paid") {
          const updated = await markOrderPaidBySessionId(sessionId);
          if (updated) {
            return NextResponse.json({ order: updated });
          }
        }
      }
      const existing = await getOrderBySessionId(sessionId);
      if (!existing) {
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      }
      return NextResponse.json({ order: existing });
    }

    if (orderNumber) {
      const order = await getOrderByNumber(orderNumber);
      if (!order) {
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      }
      return NextResponse.json({ order });
    }

    return NextResponse.json(
      { error: "Missing session_id or order parameter" },
      { status: 400 }
    );
  } catch (err) {
    console.error("GET /api/orders/confirm error:", err);
    return NextResponse.json(
      { error: "Failed to verify order" },
      { status: 500 }
    );
  }
}
