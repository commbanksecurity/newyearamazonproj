"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Package, Search } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Order } from "@/types";
import { ProductImage } from "@/components/ProductImage";

export default function OrdersPage() {
  const { recentOrderNumbers, isHydrated } = useCart();
  const [lookupInput, setLookupInput] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchedLabel, setSearchedLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!isHydrated || recentOrderNumbers.length === 0) return;
    setLoading(true);
    fetch(
      `/api/orders?orderNumbers=${encodeURIComponent(
        recentOrderNumbers.join(",")
      )}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.orders)) setOrders(data.orders);
      })
      .finally(() => setLoading(false));
  }, [isHydrated, recentOrderNumbers]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = lookupInput.trim();
    if (!val) return;

    setLoading(true);
    setSearchedLabel(val);

    const paramKey = val.includes("@") ? "email" : "orderNumber";
    try {
      const res = await fetch(
        `/api/orders?${paramKey}=${encodeURIComponent(val)}`
      );
      const data = await res.json();
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1020px] px-4 sm:px-6 py-8">
      <div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ozzy-ink">
          Track Your Orders
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          View recent orders placed on this device or look up any Ozzy Buys
          order using your email address or order number (e.g.,{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-ozzy-ink">
            OZY-123-4567890
          </code>
          ).
        </p>

        <form
          onSubmit={handleLookup}
          className="mt-5 flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Enter email address or order number (OZY-...)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-ozzy-ink placeholder:text-slate-400 focus:border-ozzy-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-ozzy-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-ozzy-primary-hover transition-colors"
          >
            Find Orders
          </button>
        </form>
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-ozzy-primary" />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Package className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-ozzy-ink">
            {searchedLabel
              ? `No orders found for "${searchedLabel}"`
              : "No recent orders on this device yet"}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
            Place a guest order via checkout or search using the email address
            you entered at checkout.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-full bg-ozzy-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-ozzy-primary-hover transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5 text-xs text-slate-600">
                <div className="flex flex-wrap gap-6">
                  <div>
                    <p className="uppercase font-bold tracking-wider text-[10px] text-slate-400">
                      Order Date
                    </p>
                    <p className="text-ozzy-ink font-semibold mt-0.5">
                      {new Date(order.created_at).toLocaleDateString("en-AU", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="uppercase font-bold tracking-wider text-[10px] text-slate-400">
                      Total
                    </p>
                    <p className="text-ozzy-ink font-bold mt-0.5">
                      ${order.total.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="uppercase font-bold tracking-wider text-[10px] text-slate-400">
                      Deliver To
                    </p>
                    <p className="text-ozzy-ink font-semibold mt-0.5">
                      {order.customer_name} ({order.city}, {order.state},{" "}
                      {order.country})
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-mono font-bold text-ozzy-ink">
                    {order.order_number}
                  </p>
                  <span
                    className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      order.status === "PAID"
                        ? "bg-emerald-50 text-ozzy-primary border border-emerald-200"
                        : "bg-amber-50 text-amber-800 border border-amber-200"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-slate-100 px-5">
                {(order.items ?? []).map((item, idx) => (
                  <div
                    key={`${item.product_id}-${idx}`}
                    className="flex items-center gap-4 py-4"
                  >
                    <ProductImage
                      src={item.product_image}
                      alt={item.product_name}
                      className="h-16 w-16 shrink-0 rounded-xl border border-slate-100"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.product_id}`}
                        className="text-sm font-semibold text-ozzy-ink hover:text-ozzy-primary line-clamp-1"
                      >
                        {item.product_name}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Qty: {item.quantity} × ${item.unit_price.toFixed(2)}
                      </p>
                    </div>
                    <Link
                      href={`/products/${item.product_id}`}
                      className="hidden sm:inline-block rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-semibold text-ozzy-ink hover:border-ozzy-primary hover:text-ozzy-primary transition-colors shrink-0"
                    >
                      Buy again
                    </Link>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
