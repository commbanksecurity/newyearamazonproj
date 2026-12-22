import { NextRequest, NextResponse } from "next/server";
import { authorizedPreviewRequest, isOrderEmailPreviewEnvironment, sendOrderEmailPreview } from "@/lib/order-email-preview";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const response = (body: Record<string, unknown>, status: number) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: NextRequest) {
  if (!isOrderEmailPreviewEnvironment()) return response({ error: "Not found." }, 404);
  if (!authorizedPreviewRequest(request.headers.get("authorization"))) {
    return response({ error: "Incorrect preview access token." }, 401);
  }
  try {
    // No request body, email address, order ID, amount or HTML is accepted from the client.
    const result = await sendOrderEmailPreview();
    return response({ accepted: true, id: result.id }, 200);
  } catch {
    return response({ error: "The sample was not confirmed. Check the preview environment variables and Resend logs. Retry with the same deployment." }, 503);
  }
}
