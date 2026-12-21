import crypto from "crypto";
import { getSupabaseAdmin } from "@/lib/supabase";
import { GuestShippingDetails, Order, OrderItem } from "@/types";

// In-memory fallback store used ONLY when Supabase env vars are not yet configured locally
const globalForOrders = globalThis as unknown as {
  __localOrders?: Map<string, Order>;
};
const localOrdersStore = globalForOrders.__localOrders ?? new Map<string, Order>();
if (!globalForOrders.__localOrders) {
  globalForOrders.__localOrders = localOrdersStore;
}

export function generateOrderNumber(): string {
  const part1 = String(100 + Math.floor(Math.random() * 900));
  const part2 = String(1000000 + Math.floor(Math.random() * 9000000));
  return `AMZ-${part1}-${part2}`;
}

export async function createOrderRecord(params: {
  shipping: GuestShippingDetails;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  status: "PENDING" | "PAID";
  stripeSessionId?: string | null;
}): Promise<Order> {
  const orderNumber = generateOrderNumber();
  const admin = getSupabaseAdmin();

  if (admin) {
    const { data: orderRow, error: orderError } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_name: params.shipping.fullName,
        customer_email: params.shipping.email.toLowerCase(),
        customer_phone: params.shipping.phone,
        address_line1: params.shipping.addressLine1,
        address_line2: params.shipping.addressLine2 || null,
        city: params.shipping.city,
        state: params.shipping.state,
        postal_code: params.shipping.postalCode,
        country: params.shipping.country || "US",
        subtotal: params.subtotal,
        shipping_cost: params.shippingCost,
        tax: params.tax,
        total: params.total,
        status: params.status,
        stripe_session_id: params.stripeSessionId ?? null,
      })
      .select()
      .single();

    if (orderError || !orderRow) {
      throw new Error(orderError?.message || "Failed to create order in Supabase");
    }

    const itemRows = params.items.map((item) => ({
      order_id: orderRow.id,
      product_id: item.product_id,
      product_name: item.product_name,
      product_image: item.product_image,
      unit_price: item.unit_price,
      quantity: item.quantity,
    }));

    const { error: itemsError } = await admin.from("order_items").insert(itemRows);
    if (itemsError) {
      throw new Error(itemsError.message);
    }

    return {
      ...(orderRow as Order),
      subtotal: Number(orderRow.subtotal),
      shipping_cost: Number(orderRow.shipping_cost),
      tax: Number(orderRow.tax),
      total: Number(orderRow.total),
      items: params.items,
    };
  }

  // Local fallback store when Supabase is not yet connected
  const order: Order = {
    id: crypto.randomUUID(),
    order_number: orderNumber,
    customer_name: params.shipping.fullName,
    customer_email: params.shipping.email.toLowerCase(),
    customer_phone: params.shipping.phone,
    address_line1: params.shipping.addressLine1,
    address_line2: params.shipping.addressLine2 || null,
    city: params.shipping.city,
    state: params.shipping.state,
    postal_code: params.shipping.postalCode,
    country: params.shipping.country || "US",
    subtotal: params.subtotal,
    shipping_cost: params.shippingCost,
    tax: params.tax,
    total: params.total,
    status: params.status,
    stripe_session_id: params.stripeSessionId ?? null,
    created_at: new Date().toISOString(),
    items: params.items,
  };

  localOrdersStore.set(order.id, order);
  return order;
}

export async function attachStripeSessionToOrder(
  orderId: string,
  stripeSessionId: string
): Promise<void> {
  const admin = getSupabaseAdmin();
  if (admin) {
    await admin
      .from("orders")
      .update({ stripe_session_id: stripeSessionId })
      .eq("id", orderId);
    return;
  }

  const existing = localOrdersStore.get(orderId);
  if (existing) {
    existing.stripe_session_id = stripeSessionId;
  }
}

export async function markOrderPaidBySessionId(
  stripeSessionId: string
): Promise<Order | null> {
  const admin = getSupabaseAdmin();
  if (admin) {
    const { data, error } = await admin
      .from("orders")
      .update({ status: "PAID" })
      .eq("stripe_session_id", stripeSessionId)
      .select("*, order_items(*)")
      .maybeSingle();

    if (error || !data) return null;
    return normalizeOrderRow(data);
  }

  for (const order of localOrdersStore.values()) {
    if (order.stripe_session_id === stripeSessionId) {
      order.status = "PAID";
      return order;
    }
  }
  return null;
}

export async function getOrderBySessionId(
  stripeSessionId: string
): Promise<Order | null> {
  const admin = getSupabaseAdmin();
  if (admin) {
    const { data, error } = await admin
      .from("orders")
      .select("*, order_items(*)")
      .eq("stripe_session_id", stripeSessionId)
      .maybeSingle();

    if (error || !data) return null;
    return normalizeOrderRow(data);
  }

  for (const order of localOrdersStore.values()) {
    if (order.stripe_session_id === stripeSessionId) return order;
  }
  return null;
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  const admin = getSupabaseAdmin();
  if (admin) {
    const { data, error } = await admin
      .from("orders")
      .select("*, order_items(*)")
      .eq("order_number", orderNumber.trim().toUpperCase())
      .maybeSingle();

    if (error || !data) return null;
    return normalizeOrderRow(data);
  }

  for (const order of localOrdersStore.values()) {
    if (order.order_number === orderNumber.trim().toUpperCase()) return order;
  }
  return null;
}

export async function findOrders(params: {
  email?: string;
  orderNumber?: string;
  orderNumbers?: string[];
}): Promise<Order[]> {
  const admin = getSupabaseAdmin();

  if (admin) {
    let q = admin
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false })
      .limit(25);

    if (params.orderNumber) {
      q = q.eq("order_number", params.orderNumber.trim().toUpperCase());
    } else if (params.email) {
      q = q.eq("customer_email", params.email.trim().toLowerCase());
    } else if (params.orderNumbers && params.orderNumbers.length > 0) {
      q = q.in("order_number", params.orderNumbers.slice(0, 20));
    } else {
      return [];
    }

    const { data, error } = await q;
    if (error || !data) return [];
    return data.map(normalizeOrderRow);
  }

  const all = Array.from(localOrdersStore.values()).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  if (params.orderNumber) {
    return all.filter(
      (o) => o.order_number === params.orderNumber!.trim().toUpperCase()
    );
  }
  if (params.email) {
    return all.filter(
      (o) => o.customer_email.toLowerCase() === params.email!.trim().toLowerCase()
    );
  }
  if (params.orderNumbers && params.orderNumbers.length > 0) {
    const set = new Set(params.orderNumbers);
    return all.filter((o) => set.has(o.order_number));
  }
  return [];
}

function normalizeOrderRow(row: Record<string, unknown>): Order {
  const rawItems = Array.isArray(row.order_items)
    ? (row.order_items as Record<string, unknown>[])
    : [];

  return {
    id: String(row.id),
    order_number: String(row.order_number),
    customer_name: String(row.customer_name),
    customer_email: String(row.customer_email),
    customer_phone: String(row.customer_phone ?? ""),
    address_line1: String(row.address_line1),
    address_line2: row.address_line2 ? String(row.address_line2) : null,
    city: String(row.city),
    state: String(row.state),
    postal_code: String(row.postal_code),
    country: String(row.country ?? "US"),
    subtotal: Number(row.subtotal),
    shipping_cost: Number(row.shipping_cost),
    tax: Number(row.tax),
    total: Number(row.total),
    status: (row.status as Order["status"]) ?? "PENDING",
    stripe_session_id: row.stripe_session_id ? String(row.stripe_session_id) : null,
    created_at: String(row.created_at),
    items: rawItems.map((it) => ({
      id: String(it.id),
      order_id: String(it.order_id),
      product_id: String(it.product_id),
      product_name: String(it.product_name),
      product_image: String(it.product_image),
      unit_price: Number(it.unit_price),
      quantity: Number(it.quantity),
    })),
  };
}
