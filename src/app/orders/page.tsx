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
    <div className="mx-auto max-w-[1000px] px-3 sm:px-5 py-6">
      <div className="mb-6 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Your Orders</h1>
        <p className="mt-1 text-xs text-slate-600">
          Track guest orders placed on this browser or look up any order by
          email address or order number (e.g., <code>AMZ-123-4567890</code>).
        </p>

        <form onSubmit={handleLookup} className="mt-4 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Enter email address or order number (AMZ-...)"
              className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-amazon-orange focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-amazon-navy px-5 py-2 text-sm font-semibold text-white hover:bg-amazon-navy-light transition-colors"
          >
            Find Orders
          </button>
        </form>
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-amazon-navy" />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center shadow-sm">
          <Package className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">
            {searchedLabel
              ? `No orders found for "${searchedLabel}"`
              : "No recent orders on this device yet"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Place a guest order via checkout or search with the email address
            you used during checkout.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-block rounded-full bg-amazon-yellow px-6 py-2 text-sm font-bold text-slate-900 hover:bg-amazon-yellow-hover"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-600">
                <div className="flex flex-wrap gap-6">
                  <div>
                    <p className="uppercase font-semibold text-slate-500">
                      Order Placed
                    </p>
                    <p className="text-slate-900 font-medium">
                      {new Date(order.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="uppercase font-semibold text-slate-500">
                      Total
                    </p>
                    <p className="text-slate-900 font-bold">
                      ${order.total.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="uppercase font-semibold text-slate-500">
                      Ship To
                    </p>
                    <p className="text-slate-900 font-medium">
                      {order.customer_name} ({order.city}, {order.state})
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-mono font-bold text-slate-900">
                    {order.order_number}
                  </p>
                  <span
                    className={`mt-0.5 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      order.status === "PAID"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-slate-200 px-5">
                {(order.items ?? []).map((item, idx) => (
                  <div
                    key={`${item.product_id}-${idx}`}
                    className="flex items-center gap-4 py-4"
                  >
                    <ProductImage
                      src={item.product_image}
                      alt={item.product_name}
                      className="h-16 w-16 shrink-0 rounded border border-slate-100"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.product_id}`}
                        className="text-sm font-semibold text-amazon-teal hover:underline line-clamp-1"
                      >
                        {item.product_name}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Qty: {item.quantity} · ${item.unit_price.toFixed(2)} each
                      </p>
                    </div>
                    <Link
                      href={`/products/${item.product_id}`}
                      className="hidden sm:inline-block rounded-full bg-amazon-yellow px-4 py-1.5 text-xs font-semibold text-slate-900 hover:bg-amazon-yellow-hover shrink-0"
                    >
                      Buy it again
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
