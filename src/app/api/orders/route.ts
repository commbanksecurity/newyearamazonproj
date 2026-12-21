import { NextRequest, NextResponse } from "next/server";
import { findOrders } from "@/lib/orders";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const email = sp.get("email") || undefined;
    const orderNumber = sp.get("orderNumber") || undefined;
    const orderNumbersParam = sp.get("orderNumbers") || undefined;

    const orderNumbers = orderNumbersParam
      ? orderNumbersParam
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    const orders = await findOrders({ email, orderNumber, orderNumbers });
    return NextResponse.json({ orders });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to load orders" },
      { status: 500 }
    );
  }
}
