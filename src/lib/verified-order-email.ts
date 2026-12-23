import type Stripe from "stripe";
import type { OrderEmailData, OrderEmailItem } from "./order-email";

type StoredItem = { name: string; quantity: number; image?: string; audUnitMinor?: number; size?: string };
export type StoredPaidOrder = {
  id: string;
  order_number: string;
  status: string;
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
  aud_unit_minor: number;
  aud_shipping_minor: number;
  paid_minor: number | null;
  paid_currency: string | null;
  paid_at: string | null;
  items: StoredItem[];
  customer_details: { name: string; email: string } | null;
  shipping_details: {
    name: string;
    address: { line1: string; line2?: string; city: string; state: string; postal_code: string; country: string };
  } | null;
};
type SessionEvidence = Pick<Stripe.Checkout.Session,
  "id" | "livemode" | "status" | "mode" | "payment_status" | "currency" |
  "amount_total" | "amount_subtotal" | "client_reference_id" | "metadata" |
  "payment_intent" | "customer_details">;
type IntentEvidence = Pick<Stripe.PaymentIntent, "id" | "livemode" | "status" | "currency" | "amount_received">;
type LineEvidence = Pick<Stripe.LineItem,
  "description" | "quantity" | "currency" | "amount_subtotal" | "amount_total" | "amount_discount" | "amount_tax"> &
  { price: Pick<Stripe.Price, "unit_amount" | "currency"> | null };

const FLOW = "store_live_checkout_v1";
const fail = () => { throw new Error("Order payment or AUD line items did not verify."); };
const safeInt = (v: unknown, min: number): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= min;
const present = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const email = (v: unknown): string => present(v) ? v.trim().toLowerCase() : "";

export function verifyOrderEmailData(
  order: StoredPaidOrder, session: SessionEvidence, intent: IntentEvidence,
  lines: readonly LineEvidence[],
): OrderEmailData {
  const intentId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
  if (!present(order.id) || !present(order.order_number) || order.status !== "PAID" ||
      !present(order.stripe_session_id) || !order.stripe_session_id.startsWith("cs_live_") ||
      !present(order.stripe_payment_intent) || !order.stripe_payment_intent.startsWith("pi_") ||
      !safeInt(order.aud_unit_minor, 1) || !safeInt(order.aud_shipping_minor, 0) ||
      !safeInt(order.paid_minor, 1) || order.paid_currency !== "aud" ||
      order.paid_minor !== order.aud_unit_minor + order.aud_shipping_minor ||
      session.id !== order.stripe_session_id || session.livemode !== true ||
      session.mode !== "payment" || session.status !== "complete" || session.payment_status !== "paid" ||
      session.currency !== "aud" || session.amount_total !== order.paid_minor ||
      session.amount_subtotal !== order.paid_minor || session.metadata?.flow !== FLOW ||
      session.metadata.order_id !== order.id || session.client_reference_id !== order.id ||
      intentId !== order.stripe_payment_intent || intent.id !== intentId ||
      intent.livemode !== true || intent.status !== "succeeded" ||
      intent.currency !== "aud" || intent.amount_received !== order.paid_minor) fail();

  if (!Array.isArray(order.items) || order.items.length === 0 || order.items.length > 99 ||
      !Array.isArray(lines) || lines.length !== 1) fail();

  const summaryLine = lines[0];
  if (summaryLine.currency !== "aud" || summaryLine.price?.currency !== "aud" ||
      summaryLine.quantity !== 1 || summaryLine.price.unit_amount !== order.paid_minor ||
      summaryLine.amount_total !== order.paid_minor || summaryLine.amount_discount !== 0 ||
      summaryLine.amount_tax !== 0 || summaryLine.amount_subtotal !== order.paid_minor) fail();

  const output: OrderEmailItem[] = [];
  let subtotal = 0;
  for (const item of order.items) {
    const unit = item.audUnitMinor;
    if (!present(item.name) || !safeInt(item.quantity, 1) || !safeInt(unit, 1)) fail();
    const size = present(item.size) && item.size.trim().length <= 120 ? item.size.trim() : undefined;
    output.push({ name: item.name, quantity: item.quantity, audUnitMinor: unit!, image: item.image, ...(size ? { size } : {}) });
    subtotal += unit! * item.quantity;
  }
  if (subtotal !== order.aud_unit_minor) fail();

  const recipient = email(order.customer_details?.email);
  const shipping = order.shipping_details;
  const a = shipping?.address;
  const paidAt = Date.parse(order.paid_at ?? "");
  if (!recipient || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(recipient) ||
      recipient !== email(session.customer_details?.email) ||
      !present(order.customer_details?.name) || !present(shipping?.name) ||
      !present(a?.line1) || !present(a?.city) || !present(a?.state) ||
      !present(a?.postal_code) || !present(a?.country) || !Number.isFinite(paidAt)) fail();

  return {
    orderNumber: order.order_number,
    orderDate: new Intl.DateTimeFormat("en-AU", {
      dateStyle: "long", timeZone: "Australia/Sydney",
    }).format(new Date(paidAt)),
    customerName: order.customer_details!.name,
    customerEmail: recipient,
    currency: "aud",
    paymentStatus: "paid",
    items: output,
    audSubtotalMinor: subtotal,
    audShippingMinor: order.aud_shipping_minor,
    audTotalMinor: order.paid_minor!,
    shippingAddress: {
      name: shipping!.name, line1: a!.line1, line2: a!.line2, city: a!.city,
      state: a!.state, postalCode: a!.postal_code, country: a!.country,
    },
  };
}

export async function readVerifiedOrderEmailData(stripe: Stripe, order: StoredPaidOrder) {
  if (order.status !== "PAID" || !order.stripe_session_id?.startsWith("cs_live_") ||
      !order.stripe_payment_intent?.startsWith("pi_")) fail();
  const session = await stripe.checkout.sessions.retrieve(order.stripe_session_id!);
  const intent = await stripe.paymentIntents.retrieve(order.stripe_payment_intent!);
  const lines = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 })
    .autoPagingToArray({ limit: 101 });
  return verifyOrderEmailData(order, session, intent, lines);
}
