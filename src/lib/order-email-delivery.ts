import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type Stripe from "stripe";
import { buildOrderConfirmationEmail } from "./order-email";
import { readVerifiedOrderEmailData } from "./verified-order-email";

/** Genuine-store delivery is disabled by default and is never a public API.
 * The learning/demo storefront must leave this disabled. */
export function isOrderConfirmationEnabled(env = process.env) {
  return env.VERCEL_ENV === "production" && env.ORDER_CONFIRMATION_ENABLED === "true";
}

type DeliveryResult = "done" | "retry";

export async function deliverPaidOrderEmail(
  stripe: Stripe,
  admin: SupabaseClient,
  orderId: string,
): Promise<DeliveryResult> {
  if (!isOrderConfirmationEnabled()) return "done";
  try {
    const { data: job, error: jobError } = await admin
      .from("ozzy_order_email_outbox").select("state").eq("order_id", orderId).maybeSingle();
    if (jobError) return "retry";
    if (!job || job.state === "sent" || job.state === "review") return "done";
    const key = process.env.RESEND_API_KEY;
    if (!key?.startsWith("re_")) return "retry";

    const { data: order, error: orderError } = await admin.from("ozzy_live_orders")
      .select("id,order_number,status,stripe_session_id,stripe_payment_intent,aud_unit_minor,aud_shipping_minor,paid_minor,paid_currency,paid_at,items,customer_details,shipping_details")
      .eq("id", orderId).maybeSingle();
    if (orderError || !order) return "retry";

    // The recipient, order ID, products and AUD totals must match independently
    // retrieved evidence of a successful payment, not a public request.
    const verified = await readVerifiedOrderEmailData(stripe, order as Parameters<typeof readVerifiedOrderEmailData>[1]);
    const content = buildOrderConfirmationEmail(verified);
    const fromAddress =
      process.env.ORDER_EMAIL_FROM?.trim() || "Ozzy Buys <orders@ozzybuys.com>";
    const replyTo = process.env.ORDER_EMAIL_REPLY_TO?.trim();

    const payload = JSON.stringify({
      from: fromAddress,
      ...(replyTo ? { reply_to: replyTo } : {}),
      to: [verified.customerEmail],
      ...content,
    });
    const payloadHash = createHash("sha256").update(payload).digest("hex");
    const { data: claim, error: claimError } = await admin.rpc("ozzy_claim_order_email", {
      p_order_id: orderId, p_payload_hash: payloadHash,
    });
    if (claimError || !claim || claim.state === "busy") return "retry";
    if (["missing", "sent", "review"].includes(claim.state)) return "done";
    if (claim.state !== "claimed" || typeof claim.token !== "string") return "retry";

    const finish = async (outcome: "sent" | "pending" | "review", id: string | null = null) => {
      const { data: ok, error } = await admin.rpc("ozzy_finish_order_email", {
        p_order_id: orderId, p_token: claim.token, p_outcome: outcome, p_resend_id: id,
      });
      return !error && ok === true;
    };

    // Stable for every attempt at this order. A provider timeout is ambiguous:
    // retry only inside the SQL-enforced deduplication window.
    let response: Response;
    try {
      response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `ozzy-confirmation/${orderId}`,
        },
        body: payload,
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(12000),
      });
    } catch {
      await finish("pending");
      return "retry";
    }
    if (!response.ok) {
      // Never print provider errors: they can contain customer information.
      await finish("pending");
      return "retry";
    }
    const result: unknown = await response.json().catch(() => null);
    if (!result || typeof result !== "object" || !("id" in result) ||
        typeof result.id !== "string" || !result.id || result.id.length > 128) {
      await finish("pending");
      return "retry";
    }
    return await finish("sent", result.id) ? "done" : "retry";
  } catch {
    // Payment is already committed. Returning retry makes Stripe retry the
    // event without reversing payment or allocating stock again.
    return "retry";
  }
}
