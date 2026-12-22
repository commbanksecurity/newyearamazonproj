import { createHash } from "node:crypto";
import { getStripe } from "@/lib/stripe";
import type Stripe from "stripe";

export const FLOW = "ozzy_checkout_preview_v1";

export function sandboxStripe() {
  return process.env.VERCEL_ENV === "preview" &&
    process.env.CHECKOUT_SANDBOX_ENABLED === "true" &&
    process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_")
    ? getStripe()
    : null;
}

export function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function paidSandboxSession(session: Stripe.Checkout.Session) {
  const amount = Number(session.metadata?.aud_total_minor);
  return !session.livemode && session.id.startsWith("cs_test_") &&
    session.metadata?.flow === FLOW && session.mode === "payment" &&
    session.status === "complete" && session.payment_status === "paid" &&
    session.currency === "aud" && Number.isSafeInteger(amount) &&
    amount > 0 && session.amount_total === amount;
}

export async function getAudRate() {
  const res = await fetch("https://api.frankfurter.dev/v2/rates?base=USD&quotes=AUD", {
    cache: "no-store", signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error("Exchange rate unavailable");
  const rows: unknown = await res.json();
  if (!Array.isArray(rows)) throw new Error("Exchange rate unavailable");
  const row = rows.find((r) => r?.base === "USD" && r?.quote === "AUD");
  const date = typeof row?.date === "string" ? row.date : "";
  const age = Date.now() - Date.parse(date);
  if (!row || typeof row.rate !== "number" || !Number.isFinite(row.rate) ||
      row.rate <= 0 || row.rate > 10 || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(age) || age < -86400000 || age > 7 * 86400000) {
    throw new Error("Exchange rate unavailable");
  }
  return { rate: row.rate as number, date };
}
