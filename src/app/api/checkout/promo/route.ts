import { NextRequest, NextResponse } from "next/server";
import { normalizePromoCode, resolvePromoCode } from "@/lib/promo";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const normalized = normalizePromoCode(body?.code);

    if (!normalized) {
      return NextResponse.json(
        { valid: false, error: "Please enter a promo code." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const offer = resolvePromoCode(normalized);
    if (!offer) {
      return NextResponse.json(
        { valid: false, error: "Invalid promo code. Please check and try again." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      {
        valid: true,
        code: offer.code,
        percentOff: offer.percentOff,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { valid: false, error: "Unable to validate promo code right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
