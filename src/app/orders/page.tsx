"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Loader2, Package, Search } from "lucide-react";
import type { SafeLiveOrder } from "@/lib/orders";
import { ProductImage } from "@/components/ProductImage";

const money = (minor: number) =>
  `$${(minor / 100).toLocaleString("en-AU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const field = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-ozzy-ink placeholder:text-slate-400 focus:border-ozzy-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15";

export default function OrdersPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [orders, setOrders] = useState<SafeLiveOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLookup(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setSearched(true);
    setError(null);
    setOrders([]);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: orderNumber.trim(), email: email.trim() }),
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to find order.");
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to find order.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1020px] px-4 sm:px-6 py-8">
      <div className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ozzy-ink">Track Your Orders</h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Enter your complete order reference and the email address used at checkout.
        </p>
        <form onSubmit={handleLookup} className="mt-5 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <label className="block text-sm font-semibold text-ozzy-ink">
            Order reference
            <input type="text" required value={orderNumber} maxLength={36}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="STR-…" autoComplete="off" className={field + " mt-1.5"} />
          </label>
          <label className="block text-sm font-semibold text-ozzy-ink">
            Checkout email
            <input type="email" required value={email} maxLength={250}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com" autoComplete="email" className={field + " mt-1.5"} />
          </label>
          <button type="submit" disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-ozzy-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-ozzy-primary-hover disabled:opacity-60">
            <Search className="h-4 w-4" aria-hidden="true" /> Find Order
          </button>
        </form>
        {error && <p role="alert" className="mt-3 text-sm text-rose-800">{error}</p>}
      </div>

      {loading ? (
        <div className="py-16 text-center" role="status">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-ozzy-primary" aria-label="Loading order" />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Package className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-ozzy-ink">
            {searched && !error ? "No matching order found" : "Look up an order"}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
            Check the reference and email from your checkout confirmation.
          </p>
          <Link href="/products" className="mt-6 inline-block rounded-full bg-ozzy-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-ozzy-primary-hover">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4" aria-live="polite">
          {orders.map((order) => (
            <article key={order.orderNumber} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5 text-xs text-slate-600">
                <div className="flex flex-wrap gap-6">
                  <div>
                    <p className="uppercase font-bold tracking-wider text-[10px] text-slate-400">Order Date</p>
                    <p className="text-ozzy-ink font-semibold mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  <div>
                    <p className="uppercase font-bold tracking-wider text-[10px] text-slate-400">
                      {order.status === "PAID" ? "Total Paid" : "Order Total"}
                    </p>
                    <p className="text-ozzy-ink font-bold mt-0.5">{money(order.paidMinor ?? order.totalMinor)} AUD</p>
                  </div>
                </div>
                <div className="max-w-full text-right">
                  <p className="break-all font-mono font-bold text-ozzy-ink">{order.orderNumber}</p>
                  <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${order.status === "PAID" ? "bg-emerald-50 text-ozzy-primary border border-emerald-200" : "bg-amber-50 text-amber-800 border border-amber-200"}`}>
                    {order.status === "RESERVED" ? "Awaiting payment confirmation" : order.status}
                  </span>
                </div>
              </div>
              <div className="divide-y divide-slate-100 px-5">
                {order.items.length === 0 && <p className="py-4 text-sm text-slate-500">Item details unavailable for this order.</p>}
                {order.items.map((item, index) => (
                  <div key={`${item.id}-${index}`} className="flex items-center gap-4 py-4">
                    <ProductImage src={item.image} alt={item.name} className="h-16 w-16 shrink-0 rounded-xl border border-slate-100" />
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${encodeURIComponent(item.id)}`} className="text-sm font-semibold text-ozzy-ink hover:text-ozzy-primary">
                        {item.name}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {item.size ? (
                          <>
                            <span className="font-semibold text-ozzy-primary">Size: {item.size}</span>
                            {" · "}
                          </>
                        ) : null}
                        Qty: {item.quantity} × {money(item.unitMinor)}
                      </p>
                    </div>
                    <Link href={`/products/${encodeURIComponent(item.id)}`}
                      className="hidden sm:inline-block rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-semibold text-ozzy-ink hover:border-ozzy-primary hover:text-ozzy-primary shrink-0">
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
