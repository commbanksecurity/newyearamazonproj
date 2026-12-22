import { NextRequest, NextResponse } from "next/server";
import { findLiveOrder, validLiveOrderLookup } from "@/lib/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };

async function lookup(orderNumber: unknown, email: unknown) {
  if (typeof orderNumber !== "string" || typeof email !== "string" ||
      !validLiveOrderLookup(orderNumber, email)) {
    return NextResponse.json({ error: "Both orderNumber and email are required." }, { status: 400, headers });
  }
  try {
    const order = await findLiveOrder(orderNumber, email);
    return NextResponse.json({ orders: order ? [order] : [] }, { headers });
  } catch {
    return NextResponse.json({ error: "Order lookup unavailable." }, { status: 503, headers });
  }
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  return lookup(params.get("orderNumber"), params.get("email"));
}

// Prefer POST in new clients so customer emails are not included in URLs.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    return lookup(body?.orderNumber, body?.email);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400, headers });
  }
}
