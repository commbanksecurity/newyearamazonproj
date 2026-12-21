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
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-amazon-navy" />
        <p className="mt-3 text-sm font-medium text-slate-600">
          Confirming your order &amp; payment...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-[700px] px-4 py-12">
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">
            Unable to load order receipt
          </h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <Link
            href="/orders"
            className="mt-5 inline-block rounded-full bg-amazon-yellow px-6 py-2.5 text-sm font-bold text-slate-900 hover:bg-amazon-yellow-hover"
          >
            Look Up Your Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[860px] px-3 sm:px-5 py-8">
      <div className="rounded-lg border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex items-start gap-3 border-b border-slate-200 pb-5">
          <CheckCircle2 className="h-9 w-9 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h1 className="text-2xl font-bold text-emerald-800">
              Order placed, thank you!
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Order{" "}
              <strong className="text-slate-900">{order.order_number}</strong> ·
              Confirmation recorded for{" "}
              <strong className="text-slate-900">{order.customer_email}</strong>
            </p>
            {isDemo && (
              <p className="mt-2 inline-block rounded bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs text-amber-800">
                Demo checkout mode (add <code>STRIPE_SECRET_KEY</code> in{" "}
                <code>.env.local</code> / Vercel to redirect to live Stripe
                Checkout).
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 text-sm">
          <div className="rounded-md bg-slate-50 p-4 border border-slate-200">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">
              Shipping Address
            </h2>
            <p className="font-semibold text-slate-900">{order.customer_name}</p>
            <p className="text-slate-700">{order.address_line1}</p>
            {order.address_line2 && (
              <p className="text-slate-700">{order.address_line2}</p>
            )}
            <p className="text-slate-700">
              {order.city}, {order.state} {order.postal_code}
            </p>
            <p className="text-slate-600">{order.country}</p>
          </div>

          <div className="rounded-md bg-slate-50 p-4 border border-slate-200">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">
              Payment Summary
            </h2>
            <div className="space-y-1 text-xs text-slate-700">
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="font-bold text-emerald-700">
                  {order.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping:</span>
                <span>
                  {order.shipping_cost === 0
                    ? "FREE"
                    : `$${order.shipping_cost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Tax:</span>
                <span>${order.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1.5 text-sm font-bold text-slate-900">
                <span>Total Paid:</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Ordered Items */}
        {order.items && order.items.length > 0 && (
          <div className="mt-6">
            <h2 className="text-sm font-bold text-slate-900 mb-3">
              Items in Your Order
            </h2>
            <div className="divide-y divide-slate-200 rounded-md border border-slate-200">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.product_id}-${idx}`}
                  className="flex items-center gap-3 p-3"
                >
                  <ProductImage
                    src={item.product_image}
                    alt={item.product_name}
                    className="h-14 w-14 shrink-0 rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${item.product_id}`}
                      className="text-sm font-medium text-amazon-teal hover:underline line-clamp-1"
                    >
                      {item.product_name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      Qty: {item.quantity} × ${item.unit_price.toFixed(2)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-slate-900">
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
            className="inline-flex items-center gap-2 rounded-full bg-amazon-yellow px-6 py-2.5 text-sm font-bold text-slate-900 hover:bg-amazon-yellow-hover"
          >
            <PackageCheck className="h-4 w-4" /> View Your Orders
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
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
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-amazon-navy" />
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
