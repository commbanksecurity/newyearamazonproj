"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, PackageCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Order } from "@/types";
import { ProductImage } from "@/components/ProductImage";

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const orderParam = searchParams.get("order");
  const isDemo = searchParams.get("demo") === "true";

  const { clearCart, saveOrderNumber } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const finalizedRef = useRef(false);

  useEffect(() => {
    if (!sessionId && !orderParam) {
      setError("No order reference found.");
      setLoading(false);
      return;
    }

    const qs = sessionId
      ? `session_id=${encodeURIComponent(sessionId)}`
      : `order=${encodeURIComponent(orderParam!)}`;

    fetch(`/api/orders/confirm?${qs}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Order not found");
        return data.order as Order;
      })
      .then((confirmed) => {
        setOrder(confirmed);
        if (!finalizedRef.current) {
          finalizedRef.current = true;
          clearCart();
          saveOrderNumber(confirmed.order_number);
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not load order");
      })
      .finally(() => setLoading(false));
  }, [sessionId, orderParam, clearCart, saveOrderNumber]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[800px] px-4 py-16 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-ozzy-primary" />
        <p className="mt-3 text-sm font-medium text-slate-600">
          Confirming your Ozzy Buys order...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-[700px] px-4 py-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs">
          <h1 className="text-xl font-bold text-ozzy-ink">
            Unable to load order receipt
          </h1>
          <p className="mt-2 text-sm text-slate-500">{error}</p>
          <Link
            href="/orders"
            className="mt-6 inline-block rounded-full bg-ozzy-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-ozzy-primary-hover"
          >
            Track Your Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[860px] px-4 sm:px-6 py-8">
      <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-9 shadow-xs">
        <div className="flex items-start gap-4 border-b border-slate-100 pb-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-ozzy-primary">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-ozzy-ink">
              Order confirmed — thank you for shopping with Ozzy Buys!
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Order{" "}
              <strong className="font-mono text-ozzy-ink">
                {order.order_number}
              </strong>{" "}
              · Recorded for{" "}
              <strong className="text-ozzy-ink">{order.customer_email}</strong>
            </p>
            {isDemo && (
              <p className="mt-2.5 inline-block rounded-lg bg-amber-50 border border-amber-200 px-3 py-1 text-xs text-amber-800">
                Demo checkout mode active (add your Stripe keys in Vercel to
                switch automatically to live Stripe Checkout).
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 text-sm">
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Delivery Address
            </h2>
            <p className="font-bold text-ozzy-ink">{order.customer_name}</p>
            <p className="text-slate-600">{order.address_line1}</p>
            {order.address_line2 && (
              <p className="text-slate-600">{order.address_line2}</p>
            )}
            <p className="text-slate-600">
              {order.city}, {order.state} {order.postal_code}
            </p>
            <p className="text-slate-500">{order.country}</p>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Payment Summary
            </h2>
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Status</span>
                <span className="font-bold text-ozzy-primary">
                  {order.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>
                  {order.shipping_cost === 0
                    ? "FREE"
                    : `$${order.shipping_cost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated GST &amp; Tax</span>
                <span>${order.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-ozzy-ink">
                <span>Total Paid</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {order.items && order.items.length > 0 && (
          <div className="mt-6">
            <h2 className="text-sm font-bold text-ozzy-ink mb-3">
              Items in Your Order
            </h2>
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.product_id}-${idx}`}
                  className="flex items-center gap-3.5 p-3.5"
                >
                  <ProductImage
                    src={item.product_image}
                    alt={item.product_name}
                    className="h-14 w-14 shrink-0 rounded-xl"
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${item.product_id}`}
                      className="text-sm font-semibold text-ozzy-ink hover:text-ozzy-primary line-clamp-1"
                    >
                      {item.product_name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      Qty: {item.quantity} × ${item.unit_price.toFixed(2)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-ozzy-ink">
                    ${(item.unit_price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 rounded-full bg-ozzy-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-ozzy-primary-hover transition-colors"
          >
            <PackageCheck className="h-4 w-4" /> Track Your Orders
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-ozzy-ink hover:bg-slate-50 transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[800px] px-4 py-16 text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-ozzy-primary" />
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
