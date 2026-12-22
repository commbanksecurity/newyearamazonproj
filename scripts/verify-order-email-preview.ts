/** Offline unit checks; no external network or database, no real payment/email. */
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { buildOrderConfirmationEmail, buildOrderConfirmationPreview } from "../src/lib/order-email";
import { verifyOrderEmailData } from "../src/lib/verified-order-email";
import { authorizedPreviewRequest, isOrderEmailPreviewEnvironment, sendOrderEmailPreview } from "../src/lib/order-email-preview";
import { POST } from "../src/app/api/order-email-preview/route";

async function main() {
  const env = {
    VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "order-email-update",
    VERCEL_URL: "example-preview.invalid", RESEND_API_KEY: "re_fixture_not_a_real_key",
    ORDER_EMAIL_PREVIEW_TO: "owner@example.invalid", ORDER_EMAIL_PREVIEW_TOKEN: "x".repeat(48),
  };
  assert(isOrderEmailPreviewEnvironment(env));
  assert(!isOrderEmailPreviewEnvironment({ ...env, VERCEL_ENV: "production" }));
  assert(!isOrderEmailPreviewEnvironment({ ...env, VERCEL_GIT_COMMIT_REF: "main" }));
  assert(authorizedPreviewRequest(`Bearer ${env.ORDER_EMAIL_PREVIEW_TOKEN}`, env));
  assert(!authorizedPreviewRequest("Bearer wrong", env));
  assert(!authorizedPreviewRequest(`Bearer ${env.ORDER_EMAIL_PREVIEW_TOKEN}`, { ...env, VERCEL_ENV: "production" }));
  assert(!authorizedPreviewRequest("Bearer short", { ...env, ORDER_EMAIL_PREVIEW_TOKEN: "short" }));

  const preview = buildOrderConfirmationPreview();
  assert(preview.subject.startsWith("[TEST]"));
  assert(preview.html.includes("does not represent an actual order or payment"));
  assert(preview.text.includes("does not represent an actual order or payment"));
  assert(preview.html.includes("max-width:760px"));
  assert(preview.html.includes("4d8abcc9-b4de-486e-ac9f-23ad07962583"));
  assert(preview.html.includes("$127.49"));

  const calls: { input: string; headers: Headers; body: any }[] = [];
  const mockFetch: typeof fetch = async (input, init) => {
    calls.push({ input: String(input), headers: new Headers(init?.headers), body: JSON.parse(String(init?.body)) });
    return new Response(JSON.stringify({ id: "fixture-accepted" }), { status: 200 });
  };
  assert.deepEqual(await sendOrderEmailPreview(env, mockFetch), { id: "fixture-accepted" });
  await sendOrderEmailPreview(env, mockFetch);
  assert.equal(calls[0].input, "https://api.resend.com/emails");
  assert.equal(calls[0].headers.get("idempotency-key"), calls[1].headers.get("idempotency-key"));
  assert.match(calls[0].headers.get("idempotency-key")!, /^ozzy-preview\/[a-f0-9]{64}$/);
  assert.deepEqual(calls[0].body.to, ["owner@example.invalid"]);
  assert.equal(calls[0].body.from, "Ozzy Buys <orders@ozzybuys.com>");
  assert.equal(calls[0].body.subject, preview.subject);
  assert(!JSON.stringify(calls[0].body).includes(env.RESEND_API_KEY));
  await assert.rejects(sendOrderEmailPreview({ ...env, VERCEL_ENV: "production" }, mockFetch));
  await assert.rejects(sendOrderEmailPreview({ ...env, ORDER_EMAIL_PREVIEW_TO: "one@example.invalid,two@example.invalid" }, mockFetch));
  await assert.rejects(sendOrderEmailPreview(env, async () => new Response("private provider error", { status: 429 })), /did not accept/);
  assert.equal(calls.length, 2);

  // Route tests: wrong token and real-production context cannot call the provider.
  const saved: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(env)) { saved[k] = process.env[k]; process.env[k] = v; }
  const oldFetch = globalThis.fetch;
  globalThis.fetch = mockFetch;
  try {
    const request = (token: string) => new NextRequest("https://example-preview.invalid/api/order-email-preview", {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      // Malicious caller-provided recipients and amounts must be ignored.
      body: JSON.stringify({ to: "not-owner@example.invalid", amount: 1, orderId: "dummy" }),
    });
    assert.equal((await POST(request("wrong"))).status, 401);
    process.env.VERCEL_ENV = "production";
    assert.equal((await POST(request(env.ORDER_EMAIL_PREVIEW_TOKEN))).status, 404);
    process.env.VERCEL_ENV = "preview";
    assert.equal((await POST(request(env.ORDER_EMAIL_PREVIEW_TOKEN))).status, 200);
    assert.deepEqual(calls.at(-1)?.body.to, ["owner@example.invalid"]);
    assert.equal(calls.length, 3);
  } finally {
    globalThis.fetch = oldFetch;
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  }

  // Synthetic verification-only fixtures. Neither actual Stripe nor a database
  // is called; any live-looking identifiers here are intentionally nonfunctional.
  type Order = Parameters<typeof verifyOrderEmailData>[0];
  type Session = Parameters<typeof verifyOrderEmailData>[1];
  type Intent = Parameters<typeof verifyOrderEmailData>[2];
  type Line = Parameters<typeof verifyOrderEmailData>[3][number];
  const order: Order = {
    id: "fixture-id", order_number: "FIXTURE-DO-NOT-SEND", status: "PAID",
    stripe_session_id: "cs_live_fixture", stripe_payment_intent: "pi_fixture",
    aud_unit_minor: 11850, aud_shipping_minor: 899, paid_minor: 12749, paid_currency: "aud",
    paid_at: "2026-12-22T00:00:00Z",
    items: [{ name: "Fixture product A", quantity: 2 }, { name: "Fixture product B", quantity: 1 }],
    customer_details: { name: "Fixture <&>", email: "fixture@example.invalid" },
    shipping_details: { name: "Fixture", address: { line1: "Fixture address", city: "Fixture", state: "NSW", postal_code: "0000", country: "AU" } },
  };
  const session: Session = {
    id: "cs_live_fixture", livemode: true, status: "complete", mode: "payment", payment_status: "paid", currency: "aud",
    amount_total: 12749, amount_subtotal: 12749, client_reference_id: "fixture-id",
    metadata: { flow: "store_live_checkout_v1", order_id: "fixture-id" }, payment_intent: "pi_fixture",
    customer_details: { email: "fixture@example.invalid" } as Session["customer_details"],
  };
  const intent: Intent = { id: "pi_fixture", livemode: true, status: "succeeded", currency: "aud", amount_received: 12749 };
  const line = (description: string, quantity: number, unit: number): Line => ({
    description, quantity, currency: "aud", amount_subtotal: quantity * unit, amount_total: quantity * unit,
    amount_tax: 0, amount_discount: 0, price: { currency: "aud", unit_amount: unit },
  });
  const lines = [line("Fixture product A", 2, 3675), line("Fixture product B", 1, 4500), line("Standard Delivery", 1, 899)];
  const data = verifyOrderEmailData(order, session, intent, lines);
  assert.equal(data.audTotalMinor, 12749);
  assert.equal(data.audSubtotalMinor, 11850);
  assert.equal(data.items[0].audUnitMinor, 3675);
  assert.equal(data.items.length, 2);
  assert.equal(data.customerEmail, "fixture@example.invalid");
  const mail = buildOrderConfirmationEmail(data);
  assert(mail.html.includes("Fixture &lt;&amp;&gt;"));
  assert(mail.html.includes("$127.49"));
  assert(!mail.subject.includes("[TEST]"));

  for (const invalid of [
    () => verifyOrderEmailData({ ...order, status: "RESERVED" }, session, intent, lines),
    () => verifyOrderEmailData(order, { ...session, livemode: false }, intent, lines),
    () => verifyOrderEmailData(order, { ...session, currency: "usd" }, intent, lines),
    () => verifyOrderEmailData(order, { ...session, payment_status: "unpaid" }, intent, lines),
    () => verifyOrderEmailData(order, { ...session, amount_total: 12500 }, intent, lines),
    () => verifyOrderEmailData(order, { ...session, client_reference_id: "other" }, intent, lines),
    () => verifyOrderEmailData(order, { ...session, metadata: { flow: "other", order_id: "fixture-id" } }, intent, lines),
    () => verifyOrderEmailData(order, { ...session, customer_details: { email: "other@example.invalid" } as Session["customer_details"] }, intent, lines),
    () => verifyOrderEmailData(order, session, { ...intent, status: "processing" }, lines),
    () => verifyOrderEmailData(order, session, { ...intent, amount_received: 12748 }, lines),
    () => verifyOrderEmailData(order, session, intent, lines.slice(0, 2)),
    () => verifyOrderEmailData(order, session, intent, [line("Wrong product", 2, 3675), ...lines.slice(1)]),
    () => verifyOrderEmailData(order, session, intent, [...lines.slice(0, 2), line("Standard Delivery", 1, 999)]),
    () => verifyOrderEmailData(order, session, intent, [{ ...lines[0], amount_discount: 1 }, ...lines.slice(1)]),
    () => buildOrderConfirmationEmail({ ...data, audTotalMinor: 1 }),
  ]) assert.throws(invalid);
  console.log("PASS: preview environment, authentication, fixed recipient, mock Resend requests, stable duplicate key, Stripe session/intent data reconciliation, 15 rejected invalid fixtures, and email HTML/text.");
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
