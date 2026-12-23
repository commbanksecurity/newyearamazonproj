import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { getSupabaseAdmin } from "@/lib/supabase";
import { deliverPaidOrderEmail } from "@/lib/order-email-delivery";
import { getProductSizing } from "@/lib/sizing";

const FLOW = "store_live_checkout_v1";
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const LIVE_SESSION = /^cs_live_[A-Za-z0-9]+$/;
const headers = { "Cache-Control": "no-store" };
const reply = (body: Record<string, unknown>, status = 200) => NextResponse.json(body, { status, headers });

export function isProduction() {
  return process.env.VERCEL_ENV === "production";
}

function liveStripe() {
  return process.env.STRIPE_SECRET_KEY?.startsWith("sk_live_") &&
    process.env.STRIPE_WEBHOOK_SECRET?.startsWith("whsec_")
    ? getStripe()
    : null;
}

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function getAudRate() {
  const rateUrl = "https://api.frankfurter.dev/v2/rates?base=USD&quotes=AUD";
  const res = await fetch(rateUrl, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error("Exchange rate unavailable");
  const rows: unknown = await res.json();
  if (!Array.isArray(rows)) throw new Error("Exchange rate unavailable");
  const row = rows.find((r) => r?.base === "USD" && r?.quote === "AUD");
  const date = typeof row?.date === "string" ? row.date : "";
  const age = Date.now() - Date.parse(date);
  if (
    !row ||
    typeof row.rate !== "number" ||
    !Number.isFinite(row.rate) ||
    row.rate <= 0 ||
    row.rate > 10 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(age) ||
    age < -86400000 ||
    age > 7 * 86400000
  ) {
    throw new Error("Exchange rate unavailable");
  }
  return { rate: row.rate as number, date };
}

export async function createLivePilot(request: NextRequest) {
  const stripe = liveStripe();
  const admin = getSupabaseAdmin();
  const pk = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || process.env.STRIPE_PUBLISHABLE_KEY;

  if (!stripe || !admin || !pk?.startsWith("pk_live_")) {
    return reply({ error: "Checkout is currently unavailable." }, 503);
  }

  let orderId: string | undefined;
  let createdSessionId: string | undefined;
  let orderInserted = false;

  try {
    const body = await request.json();
    const items = body?.items;
    const shipping = body?.shipping;

    if (!Array.isArray(items) || items.length === 0 || items.length > 99) {
      return reply({ error: "Select items first." }, 400);
    }

    const addressFields = ["fullName", "email", "phone", "addressLine1", "city", "state", "postalCode", "country"] as const;
    if (
      !shipping ||
      !addressFields.every(
        (field) => typeof shipping[field] === "string" && shipping[field].trim().length > 0 && shipping[field].length <= 250
      ) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shipping.email.trim()) ||
      !/^[A-Z]{2}$/.test(shipping.country) ||
      (shipping.addressLine2 != null && (typeof shipping.addressLine2 !== "string" || shipping.addressLine2.length > 250))
    ) {
      return reply({ error: "Enter valid contact and delivery details." }, 400);
    }

    const requestedLines: { productId: string; quantity: number; size?: string }[] = [];
    const quantities = new Map<string, number>();
    for (const item of items) {
      if (
        typeof item?.productId !== "string" ||
        !/^[A-Za-z0-9_-]{1,128}$/.test(item.productId) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 999999
      ) {
        return reply({ error: "Invalid item quantity." }, 400);
      }
      if (
        item.size != null &&
        (typeof item.size !== "string" || item.size.trim().length === 0 || item.size.trim().length > 40)
      ) {
        return reply({ error: "Invalid item size." }, 400);
      }
      const cleanSize = typeof item.size === "string" ? item.size.trim() : undefined;
      const quantity = (quantities.get(item.productId) ?? 0) + item.quantity;
      if (quantity > 999999) return reply({ error: "Invalid item quantity." }, 400);
      quantities.set(item.productId, quantity);
      requestedLines.push({ productId: item.productId, quantity: item.quantity, size: cleanSize });
    }

    const { rate, date } = await getAudRate();
    let usdSubtotalMinor = 0;
    let audSubtotalMinor = 0;

    const quotedItems: {
      id: string;
      name: string;
      image: string;
      quantity: number;
      unitMinor: number;
      audUnitMinor: number;
      size?: string;
    }[] = [];

    const { data: products, error: productError } = await admin
      .from("products")
      .select("id,name,image_url,price,stock,category,category_slug,subcategory")
      .in("id", Array.from(quantities.keys()));
    if (productError || !products) {
      return reply({ error: "Product catalogue unavailable." }, 503);
    }
    const productById = new Map(products.map((product) => [String(product.id), product] as const));

    // Validate selected sizes for every requested line and aggregate sizes per productId
    const sizesByProduct = new Map<string, Map<string, number>>();
    for (const line of requestedLines) {
      const product = productById.get(line.productId);
      if (!product) {
        return reply({ error: "One or more items in your bag are unavailable." }, 409);
      }
      const sizing = getProductSizing({
        name: String(product.name ?? ""),
        category_slug: String(product.category_slug ?? ""),
        subcategory: String(product.subcategory ?? ""),
      });
      if (sizing) {
        if (!line.size || !sizing.sizes.includes(line.size)) {
          return reply({ error: "Please select a valid size for all garments, shoes, and sized items." }, 400);
        }
        let sizeCounts = sizesByProduct.get(line.productId);
        if (!sizeCounts) {
          sizeCounts = new Map<string, number>();
          sizesByProduct.set(line.productId, sizeCounts);
        }
        sizeCounts.set(line.size, (sizeCounts.get(line.size) ?? 0) + line.quantity);
      }
    }

    for (const [productId, quantity] of quantities) {
      const product = productById.get(productId);
      const usdUnitMinor = Math.round(Number(product?.price) * 100);
      if (
        !product ||
        typeof product.name !== "string" || !product.name.trim() ||
        (!Number.isSafeInteger(Number(product.stock)) || product.stock == null || Number(product.stock) < quantity) ||
        !Number.isSafeInteger(usdUnitMinor) ||
        usdUnitMinor <= 0
      ) {
        return reply({ error: "One or more items in your bag are unavailable." }, 409);
      }

      const audUnitMinor = Math.round(usdUnitMinor * rate);

      if (!Number.isSafeInteger(audUnitMinor) || audUnitMinor <= 0 ||
          audUnitMinor > 99999999 || usdUnitMinor > 2147483647) {
        return reply({ error: "Invalid checkout amount." }, 400);
      }
      usdSubtotalMinor += usdUnitMinor * quantity;
      audSubtotalMinor += audUnitMinor * quantity;

      const sizeCounts = sizesByProduct.get(productId);
      let formattedSize: string | undefined;
      if (sizeCounts && sizeCounts.size === 1) {
        formattedSize = Array.from(sizeCounts.keys())[0];
      } else if (sizeCounts && sizeCounts.size > 1) {
        formattedSize = Array.from(sizeCounts.entries())
          .map(([sz, qty]) => `${sz} ×${qty}`)
          .join(", ");
      }

      quotedItems.push({
        id: String(product.id),
        name: product.name,
        image: typeof product.image_url === "string" ? product.image_url : "",
        quantity,
        unitMinor: usdUnitMinor,
        audUnitMinor,
        ...(formattedSize ? { size: formattedSize } : {}),
      });
    }
    const usdDeliveryMinor = usdSubtotalMinor >= 10000 ? 0 : 599;
    const audShippingMinor = usdDeliveryMinor === 0 ? 0 : Math.round(usdDeliveryMinor * rate);

    const audTotalMinor = audSubtotalMinor + audShippingMinor;
    if (!Number.isSafeInteger(usdSubtotalMinor) || usdSubtotalMinor > 2147483647 || !Number.isSafeInteger(audTotalMinor) || audTotalMinor < 50 || audTotalMinor > 99999999) {
      return reply({ error: "Invalid checkout amount." }, 400);
    }

    orderId = randomUUID();
    const orderNumber = "STR-" + orderId.replace(/-/g, "").toUpperCase().slice(0, 10);
    const totalUnits = quotedItems.reduce((sum, i) => sum + i.quantity, 0);
    const token = randomBytes(32).toString("hex");
    const address = {
      line1: shipping.addressLine1.trim(),
      line2: shipping.addressLine2?.trim() || undefined,
      city: shipping.city.trim(),
      state: shipping.state.trim(),
      postal_code: shipping.postalCode.trim(),
      country: shipping.country,
    };

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [
      {
        price_data: {
          currency: "aud",
          product_data: {
            name: `Online Order ${orderNumber} (${totalUnits} ${totalUnits === 1 ? "item" : "items"})`,
          },
          unit_amount: audTotalMinor,
        },
        quantity: 1,
      },
    ];

    const { error: insertError } = await admin.from("ozzy_live_orders").insert({
      id: orderId,
      order_number: orderNumber,
      token_hash: tokenHash(token),
      status: "RESERVED",
      items: quotedItems,
      stock_reserved: false,
      product_id: quotedItems[0].id,
      product_name:
        quotedItems.length === 1
          ? quotedItems[0].name
          : `${quotedItems[0].name} (+${quotedItems.length - 1} more)`,
      quantity: totalUnits,
      usd_unit_minor: usdSubtotalMinor,
      aud_unit_minor: audSubtotalMinor,
      aud_shipping_minor: audShippingMinor,
      customer_details: {
        name: shipping.fullName.trim(),
        email: shipping.email.trim().toLowerCase(),
        phone: shipping.phone.trim(),
      },
      shipping_details: {
        name: shipping.fullName.trim(),
        address,
      },
    });

    if (insertError) {
      throw new Error("Could not create order record");
    }

    orderInserted = true;

    const customer = await stripe.customers.create(
      {
        email: shipping.email.trim().toLowerCase(),
        name: shipping.fullName.trim(),
        phone: shipping.phone.trim(),
        shipping: { name: shipping.fullName.trim(), address, phone: shipping.phone.trim() },
      },
      { idempotencyKey: "customer-" + orderId }
    );

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://ozzybuys.com").replace(/\/$/, "");
    const returnUrl = `${siteUrl}/checkout?session_id={CHECKOUT_SESSION_ID}`;
    const itemSizesSummary = quotedItems
      .filter((i) => Boolean(i.size))
      .map((i) => `${i.id}: ${i.size}`)
      .join(" | ")
      .slice(0, 480);

    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        ui_mode: "custom",
        return_url: returnUrl,
        adaptive_pricing: { enabled: false },
        customer: customer.id,
        automatic_tax: { enabled: false },
        line_items: lineItems,
        client_reference_id: orderId,
        metadata: {
          flow: FLOW,
          order_id: orderId,
          order_number: orderNumber,
          customer_name: shipping.fullName.trim(),
          customer_email: shipping.email.trim().toLowerCase(),
          customer_phone: shipping.phone.trim(),
          shipping_address: `${address.line1}${address.line2 ? ", " + address.line2 : ""}, ${address.city}, ${address.state} ${address.postal_code}, ${address.country}`,
          fx_rate: String(rate),
          fx_date: date,
          ...(itemSizesSummary ? { item_sizes: itemSizesSummary } : {}),
        },
        expires_at: Math.floor(Date.now() / 1000) + 3600,
      },
      { idempotencyKey: "checkout-" + orderId }
    );

    createdSessionId = session.id;
    if (!session.livemode || !LIVE_SESSION.test(session.id) || !session.client_secret ||
        session.status !== "open" || session.currency !== "aud" ||
        session.amount_total !== audTotalMinor) {
      throw new Error("Invalid live session");
    }

    const { data: reserved, error: reserveError } = await admin.rpc("ozzy_reserve_order", {
      p_id: orderId,
      p_session: session.id,
    });
    if (reserveError) throw new Error("Could not reserve stock");
    if (reserved !== true) {
      throw new Error("Cart changed or stock unavailable");
    }

    const response = reply({
      mode: "live",
      orderNumber,
      clientSecret: session.client_secret,
      publishableKey: pk,
      sessionId: session.id,
      usdMinor: usdSubtotalMinor + usdDeliveryMinor,
      audMinor: audTotalMinor,
      subtotalMinor: usdSubtotalMinor,
      deliveryMinor: usdDeliveryMinor,
      taxMinor: 0,
      audShippingMinor,
      rate,
      date,
      items: quotedItems,
    });
    response.cookies.set("ozzy_checkout_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 3600,
    });
    return response;
  } catch (error) {
    if (orderId && createdSessionId) {
      try {
        let expired: Stripe.Checkout.Session;
        try {
          expired = await stripe.checkout.sessions.expire(createdSessionId);
        } catch {
          expired = await stripe.checkout.sessions.retrieve(createdSessionId);
        }
        if (expired.livemode && expired.status === "expired" &&
            expired.payment_status === "unpaid" && expired.metadata?.order_id === orderId &&
            expired.client_reference_id === orderId) {
          const { data, error: releaseError } = await admin.rpc("ozzy_expire_order", {
            p_id: orderId,
            p_session: expired.id,
          });
          if (releaseError || data !== true) console.error("Order expiry requires reconciliation", orderId);
        }
      } catch {
        console.error("Checkout expiry requires reconciliation", orderId);
      }
    } else if (orderId && orderInserted) {
      const { error: closeError } = await admin.from("ozzy_live_orders")
        .update({ status: "EXPIRED" })
        .eq("id", orderId).eq("status", "RESERVED").eq("stock_reserved", false)
        .is("stripe_session_id", null);
      if (closeError) console.error("Unreserved order requires reconciliation", orderId);
    }
    if (error instanceof Error && error.message === "Cart changed or stock unavailable") {
      return reply({ error: "One or more items in your bag are unavailable. Refresh your bag and try again." }, 409);
    }
    if (orderId) console.error("Checkout preparation failed", orderId);
    return reply({ error: "Unable to prepare checkout. Please try again." }, 503);
  }
}
export async function livePilotStatus(request: NextRequest) {
  const admin = getSupabaseAdmin();
  if (!liveStripe() || !admin) return reply({ error: "Unavailable" }, 503);
  try {
    const body = await request.json();
    const sessionId = body?.sessionId;
    const token =
      (typeof body?.token === "string" && body.token) ||
      request.cookies.get("ozzy_checkout_token")?.value;
    if (
      typeof sessionId !== "string" ||
      !LIVE_SESSION.test(sessionId) ||
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/.test(token)
    ) {
      return reply({ error: "Invalid request" }, 400);
    }

    const { data: o, error } = await admin
      .from("ozzy_live_orders")
      .select("order_number,token_hash,status,paid_minor,paid_currency,aud_unit_minor,aud_shipping_minor")
      .eq("stripe_session_id", sessionId)
      .maybeSingle();

    if (error) return reply({ error: "Unavailable" }, 503);
    if (
      !o ||
      typeof o.token_hash !== "string" ||
      !/^[a-f0-9]{64}$/.test(o.token_hash) ||
      !timingSafeEqual(Buffer.from(o.token_hash), Buffer.from(tokenHash(token)))
    ) {
      return reply({ error: "Not found" }, 404);
    }

    const verified =
      o.status === "PAID" && o.paid_currency === "aud" && Number.isSafeInteger(o.paid_minor) && o.paid_minor > 0 &&
      o.paid_minor === o.aud_unit_minor + o.aud_shipping_minor;
    return reply(verified ? { verified, paidMinor: o.paid_minor, orderNumber: o.order_number } : { verified: false, status: o.status });
  } catch {
    return reply({ error: "Unavailable" }, 503);
  }
}

export async function livePilotWebhook(request: NextRequest) {
  const stripe = liveStripe();
  const admin = getSupabaseAdmin();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !admin || !secret) return reply({ error: "Unavailable" }, 503);

  const sig = request.headers.get("stripe-signature");
  if (!sig) return reply({ error: "Missing signature" }, 400);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), sig, secret);
  } catch {
    return reply({ error: "Invalid signature" }, 400);
  }

  if (!event.livemode) return reply({ error: "Live events only" }, 400);
  if (!["checkout.session.completed", "checkout.session.expired"].includes(event.type)) {
    return reply({ received: true });
  }

  const obj = event.data.object as Stripe.Checkout.Session;
  if (obj.metadata?.flow !== FLOW) return reply({ received: true });

  const orderId = obj.metadata.order_id;
  if (!orderId || !UUID.test(orderId) || !LIVE_SESSION.test(obj.id)) {
    return reply({ error: "Invalid order" }, 400);
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(obj.id);
    const { data: o, error } = await admin.from("ozzy_live_orders")
      .select("id,status,stripe_session_id,aud_unit_minor,aud_shipping_minor")
      .eq("id", orderId).maybeSingle();

    if (error) return reply({ error: "Retry later" }, 503);
    if (
      !o ||
      !session.livemode ||
      session.mode !== "payment" ||
      session.metadata?.flow !== FLOW ||
      session.client_reference_id !== orderId ||
      session.metadata.order_id !== orderId ||
      (o.stripe_session_id && o.stripe_session_id !== session.id)
    ) {
      return reply({ error: "Order not verified" }, 409);
    }

    if (event.type === "checkout.session.expired") {
      if (session.status !== "expired" || session.payment_status !== "unpaid") {
        return reply({ error: "Session expiry not verified" }, 409);
      }
      const { data: released, error: releaseError } = await admin.rpc("ozzy_expire_order", {
        p_id: orderId,
        p_session: session.id,
      });
      return releaseError || released !== true
        ? reply({ error: "Retry later" }, 503)
        : reply({ received: true });
    }

    const paymentIntent =
      typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;

    if (
      session.status !== "complete" ||
      session.payment_status !== "paid" ||
      session.currency !== "aud" ||
      session.amount_total === null ||
      !Number.isSafeInteger(session.amount_total) ||
      session.amount_total <= 0 ||
      session.amount_total !== o.aud_unit_minor + o.aud_shipping_minor ||
      !paymentIntent?.startsWith("pi_") ||
      o.stripe_session_id !== session.id
    ) {
      return reply({ error: "Payment amount or session not verified" }, 409);
    }

    const { data: paid, error: paymentError } = await admin.rpc("ozzy_pay_order", {
      p_id: orderId,
      p_session: session.id,
      p_payment_intent: paymentIntent,
      p_amount: session.amount_total,
      p_paid_at: new Date(event.created * 1000).toISOString(),
    });
    if (paymentError || paid !== true) return reply({ error: "Retry later" }, 503);
    const confirmation = await deliverPaidOrderEmail(stripe, admin, orderId);
    return confirmation === "retry"
      ? reply({ error: "Retry confirmation delivery" }, 503)
      : reply({ received: true });
  } catch {
    return reply({ error: "Retry later" }, 503);
  }
}

export async function livePilotCancel(request: NextRequest) {
  const stripe = liveStripe();
  const admin = getSupabaseAdmin();
  if (!stripe || !admin) return reply({ error: "Unavailable" }, 503);
  try {
    const body = await request.json();
    const sessionId = body?.sessionId;
    const token =
      (typeof body?.token === "string" && body.token) ||
      request.cookies.get("ozzy_checkout_token")?.value;
    if (typeof sessionId !== "string" || !LIVE_SESSION.test(sessionId) ||
        typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
      return reply({ error: "Invalid request" }, 400);
    }
    const { data: o, error } = await admin.from("ozzy_live_orders")
      .select("id,token_hash,status").eq("stripe_session_id", sessionId).maybeSingle();
    if (error) return reply({ error: "Unavailable" }, 503);
    if (!o || typeof o.token_hash !== "string" || !/^[a-f0-9]{64}$/.test(o.token_hash) ||
        !timingSafeEqual(Buffer.from(o.token_hash), Buffer.from(tokenHash(token)))) {
      return reply({ error: "Not found" }, 404);
    }
    if (o.status === "EXPIRED") return reply({ cancelled: true });
    if (o.status !== "RESERVED") return reply({ error: "Payment may already be complete. Check order status." }, 409);

    let session = await stripe.checkout.sessions.retrieve(sessionId);
    if (!session.livemode || session.metadata?.flow !== FLOW ||
        session.metadata.order_id !== o.id || session.client_reference_id !== o.id) {
      return reply({ error: "Order not verified" }, 409);
    }
    if (session.status === "open") {
      try {
        session = await stripe.checkout.sessions.expire(sessionId);
      } catch {
        session = await stripe.checkout.sessions.retrieve(sessionId);
      }
    }
    if (session.status !== "expired" || session.payment_status !== "unpaid") {
      return reply({ error: "Payment may already be complete. Check order status." }, 409);
    }
    const { data: released, error: releaseError } = await admin.rpc("ozzy_expire_order", {
      p_id: o.id,
      p_session: sessionId,
    });
    return releaseError || released !== true
      ? reply({ error: "Unable to cancel safely. Check order status." }, 503)
      : reply({ cancelled: true });
  } catch {
    return reply({ error: "Unable to cancel safely. Check order status." }, 503);
  }
}
