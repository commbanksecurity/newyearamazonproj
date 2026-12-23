import { getSupabaseAdmin } from "@/lib/supabase";

export interface LiveOrderItem {
  id: string;
  name: string;
  image: string;
  quantity: number;
  unitMinor: number;
  size?: string;
}

export interface SafeLiveOrder {
  orderNumber: string;
  status: "RESERVED" | "PAID" | "EXPIRED";
  items: LiveOrderItem[];
  itemCurrency: "AUD";
  totalMinor: number;
  currency: "AUD";
  paidMinor: number | null;
  createdAt: string;
}

export function validLiveOrderLookup(orderNumber: unknown, email: unknown): boolean {
  return typeof orderNumber === "string" &&
    /^STR-[A-F0-9]{10}$/i.test(orderNumber.trim()) &&
    typeof email === "string" && email.trim().length <= 250 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function safeItems(value: unknown): LiveOrderItem[] {
  if (!Array.isArray(value)) return [];
  const result: LiveOrderItem[] = [];
  for (const item of value) {
    const minor =
      Number.isSafeInteger(item?.audUnitMinor) && item.audUnitMinor > 0
        ? item.audUnitMinor
        : item?.unitMinor;
    if (
      typeof item?.id === "string" &&
      typeof item.name === "string" &&
      typeof item.image === "string" &&
      Number.isSafeInteger(item.quantity) && item.quantity > 0 &&
      Number.isSafeInteger(minor) && minor > 0
    ) {
      // Whitelist keys instead of returning JSONB verbatim.
      const size =
        typeof item.size === "string" && item.size.trim().length > 0 && item.size.trim().length <= 120
          ? item.size.trim()
          : undefined;
      result.push({
        id: item.id,
        name: item.name,
        image: item.image,
        quantity: item.quantity,
        unitMinor: minor,
        ...(size ? { size } : {}),
      });
    }
  }
  return result;
}

// Live orders are retrieved only with both the order reference and purchaser email.
// No legacy table or email-only/session-ID-only lookup is used by either route.
export async function findLiveOrder(orderNumber: string, email: string): Promise<SafeLiveOrder | null> {
  if (!validLiveOrderLookup(orderNumber, email)) return null;
  const admin = getSupabaseAdmin();
  if (!admin) throw new Error("Order storage unavailable");

  const { data: order, error } = await admin
    .from("ozzy_live_orders")
    .select("order_number,status,items,aud_unit_minor,aud_shipping_minor,paid_minor,created_at")
    .eq("order_number", orderNumber.trim().toUpperCase())
    .eq("customer_email_lookup", email.trim().toLowerCase())
    .maybeSingle();

  if (error) throw new Error("Order lookup unavailable");
  if (!order) return null;
  if (!(order.status === "RESERVED" || order.status === "PAID" || order.status === "EXPIRED")) {
    return null;
  }

  return {
    orderNumber: order.order_number,
    status: order.status,
    items: safeItems(order.items),
    itemCurrency: "AUD",
    totalMinor: order.aud_unit_minor + order.aud_shipping_minor,
    currency: "AUD",
    paidMinor: order.status === "PAID" ? order.paid_minor : null,
    createdAt: order.created_at,
  };
}
