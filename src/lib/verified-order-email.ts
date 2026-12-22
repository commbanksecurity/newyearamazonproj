/**
 * Payment-to-email data adapter for genuine customer orders.
 *
 * This module does not send email and is deliberately not called by the live
 * checkout in this learning project. A future real store integration must call
 * it from server-controlled processing, after authenticated Stripe notification
 * and a successful, durable PAID transition; it must also use a durable outbox.
 * Never expose this as a client API.
 */
import type Stripe from "stripe";
import type { OrderEmailData, OrderEmailItem } from "./order-email";

type StoredItem = { name: string; quantity: number; image?: string };
type StoredPaidOrder = {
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

const FLOW = "store_live_checkout_v1"; // Matches the user's latest checkout code.
const SHIPPING = "Standard Delivery";
const fail = () => { throw new Error("Order payment or AUD line items did not verify."); };
const safeInt = (v: unknown, min: number): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= min;
const present = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const email = (v: unknown): string => present(v) ? v.trim().toLowerCase() : "";

/** Pure reconciliation, requiring server-retrieved evidence (not client claims).
 * Never use a newly computed exchange rate or the database's USD unit values.
 */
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
      !Array.isArray(lines) || lines.length !== order.items.length + (order.aud_shipping_minor > 0 ? 1 : 0)) fail();

  // The checkout uses names and quantities, not product ID in Stripe line
  // metadata. Reject ambiguous matches rather than assigning the wrong price.
  const unused = [...order.items];
  const output: OrderEmailItem[] = [];
  let shippingSeen = false;
  let subtotal = 0;
  for (const line of lines) {
    if (line.currency !== "aud" || line.price?.currency !== "aud" ||
        !safeInt(line.price.unit_amount, 1) || !safeInt(line.quantity, 1) ||
        !safeInt(line.amount_total, 1) || line.amount_discount !== 0 || line.amount_tax !== 0 ||
        line.amount_subtotal !== line.amount_total ||
        line.price.unit_amount * line.quantity !== line.amount_total) fail();
    const unit = line.price!.unit_amount!;
    const qty = line.quantity!;
    if (line.description === SHIPPING) {
      if (shippingSeen || unused.some((item) => item.name === SHIPPING) ||
          order.aud_shipping_minor <= 0 || qty !== 1 || unit !== order.aud_shipping_minor) fail();
      shippingSeen = true;
      continue;
    }
    const matchingIndices = unused.flatMap((item, index) =>
      item.name === line.description && item.quantity === qty ? [index] : []);
    if (matchingIndices.length !== 1) fail();
    const [item] = unused.splice(matchingIndices[0], 1);
    output.push({ name: item.name, quantity: qty, audUnitMinor: unit, image: item.image });
    subtotal += line.amount_total;
    if (!safeInt(subtotal, 1)) fail();
  }
  if (unused.length || shippingSeen !== (order.aud_shipping_minor > 0) ||
      subtotal !== order.aud_unit_minor) fail();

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

/** Retrieve authoritative Stripe evidence. Not wired to any endpoint.
 * Pass the order fetched by the backend using the server-only service role.
 */
export async function readVerifiedOrderEmailData(stripe: Stripe, order: StoredPaidOrder) {
  if (order.status !== "PAID" || !order.stripe_session_id?.startsWith("cs_live_") ||
      !order.stripe_payment_intent?.startsWith("pi_")) fail();
  const session = await stripe.checkout.sessions.retrieve(order.stripe_session_id!);
  const intent = await stripe.paymentIntents.retrieve(order.stripe_payment_intent!);
  // The current checkout caps line items at 100; fetch through the SDK's paginator.
  // A 101st line is deliberately rejected by the exact count check.
  const lines = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 })
    .autoPagingToArray({ limit: 101 });
  return verifyOrderEmailData(order, session, intent, lines);
}
