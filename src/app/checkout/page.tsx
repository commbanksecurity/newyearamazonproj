"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ProductImage } from "@/components/ProductImage";
import { CartItem, GuestShippingDetails } from "@/types";

const FREE_SHIPPING_THRESHOLD = 35;
const STANDARD_SHIPPING_FEE = 5.99;
const ESTIMATED_TAX_RATE = 0.08;

function CheckoutContent() {
  const searchParams = useSearchParams();
  const buyNowId = searchParams.get("buyNow");
  const buyNowQty = Math.max(1, Number(searchParams.get("qty") || 1));
  const wasCancelled = searchParams.get("cancelled") === "true";

  const { items: cartItems, isHydrated } = useCart();

  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null);
  const [loadingBuyNow, setLoadingBuyNow] = useState(Boolean(buyNowId));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [shipping, setShipping] = useState<GuestShippingDetails>({
    fullName: "",
    email: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "US",
  });

  useEffect(() => {
    if (!buyNowId) return;
    let active = true;
    setLoadingBuyNow(true);
    fetch(`/api/products/${encodeURIComponent(buyNowId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.product) {
          setBuyNowItem({ product: data.product, quantity: buyNowQty });
        }
      })
      .finally(() => {
        if (active) setLoadingBuyNow(false);
      });
    return () => {
      active = false;
    };
  }, [buyNowId, buyNowQty]);

  const activeItems: CartItem[] = buyNowId
    ? buyNowItem
      ? [buyNowItem]
      : []
    : cartItems;

  const subtotal = Number(
    activeItems
      .reduce((sum, item) => sum + item.product.price * item.quantity, 0)
      .toFixed(2)
  );
  const shippingCost =
    subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0
      ? 0
      : STANDARD_SHIPPING_FEE;
  const tax = Number((subtotal * ESTIMATED_TAX_RATE).toFixed(2));
  const total = Number((subtotal + shippingCost + tax).toFixed(2));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: activeItems.map((it) => ({
            productId: it.product.id,
            quantity: it.quantity,
          })),
          shipping,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not start checkout");
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error("Missing checkout redirect URL");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Something went wrong."
      );
      setSubmitting(false);
    }
  };

  if (!isHydrated || loadingBuyNow) {
    return (
      <div className="mx-auto max-w-[1160px] px-4 py-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-amazon-navy" />
      </div>
    );
  }

  if (activeItems.length === 0) {
    return (
      <div className="mx-auto max-w-[780px] px-4 py-12">
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">
            No items ready for checkout
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Add products to your cart first, then return here for fast guest
            checkout.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-block rounded-full bg-amazon-yellow px-6 py-2.5 text-sm font-bold text-slate-900 hover:bg-amazon-yellow-hover"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1220px] px-3 sm:px-5 py-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Guest Checkout</h1>
          <p className="text-xs text-slate-600 mt-0.5">
            No account needed — enter your shipping details and pay securely
            with Stripe.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
          <Lock className="h-3.5 w-3.5" /> 256-Bit SSL Encrypted
        </div>
      </div>

      {wasCancelled && (
        <div className="mb-5 flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            Payment was cancelled. Your items are still saved—review your
            details and try again whenever you&apos;re ready.
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="mb-5 flex items-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left: Guest Shipping & Contact Form */}
        <div className="lg:col-span-8 space-y-5">
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amazon-navy text-xs font-bold text-white">
                1
              </span>
              Contact &amp; Shipping Information
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Alex Johnson"
                  value={shipping.fullName}
                  onChange={(e) =>
                    setShipping({ ...shipping, fullName: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amazon-orange focus:outline-none focus:ring-1 focus:ring-amazon-orange"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address (for order receipt &amp; lookup) *
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="alex@example.com"
                  value={shipping.email}
                  onChange={(e) =>
                    setShipping({ ...shipping, email: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amazon-orange focus:outline-none focus:ring-1 focus:ring-amazon-orange"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="+1 (555) 234-5678"
                  value={shipping.phone}
                  onChange={(e) =>
                    setShipping({ ...shipping, phone: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amazon-orange focus:outline-none focus:ring-1 focus:ring-amazon-orange"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  autoComplete="address-line1"
                  placeholder="123 Market Street"
                  value={shipping.addressLine1}
                  onChange={(e) =>
                    setShipping({ ...shipping, addressLine1: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amazon-orange focus:outline-none focus:ring-1 focus:ring-amazon-orange"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Apartment, Suite, Unit (Optional)
                </label>
                <input
                  type="text"
                  autoComplete="address-line2"
                  placeholder="Apt 4B"
                  value={shipping.addressLine2}
                  onChange={(e) =>
                    setShipping({ ...shipping, addressLine2: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amazon-orange focus:outline-none focus:ring-1 focus:ring-amazon-orange"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  autoComplete="address-level2"
                  placeholder="Seattle"
                  value={shipping.city}
                  onChange={(e) =>
                    setShipping({ ...shipping, city: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amazon-orange focus:outline-none focus:ring-1 focus:ring-amazon-orange"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  State / Province *
                </label>
                <input
                  type="text"
                  required
                  autoComplete="address-level1"
                  placeholder="WA"
                  value={shipping.state}
                  onChange={(e) =>
                    setShipping({ ...shipping, state: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amazon-orange focus:outline-none focus:ring-1 focus:ring-amazon-orange"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ZIP / Postal Code *
                </label>
                <input
                  type="text"
                  required
                  autoComplete="postal-code"
                  placeholder="98101"
                  value={shipping.postalCode}
                  onChange={(e) =>
                    setShipping({ ...shipping, postalCode: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amazon-orange focus:outline-none focus:ring-1 focus:ring-amazon-orange"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Country *
                </label>
                <select
                  value={shipping.country}
                  onChange={(e) =>
                    setShipping({ ...shipping, country: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-amazon-orange focus:outline-none focus:ring-1 focus:ring-amazon-orange"
                >
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="GB">United Kingdom</option>
                  <option value="AU">Australia</option>
                  <option value="DE">Germany</option>
                  <option value="FR">France</option>
                  <option value="IN">India</option>
                  <option value="PK">Pakistan</option>
                  <option value="AE">United Arab Emirates</option>
                </select>
              </div>
            </div>
          </section>

          {/* Review Items */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amazon-navy text-xs font-bold text-white">
                2
              </span>
              Review Items ({activeItems.reduce((s, i) => s + i.quantity, 0)})
            </h2>

            <div className="divide-y divide-slate-200">
              {activeItems.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-3 py-3">
                  <ProductImage
                    src={product.image_url}
                    alt={product.name}
                    className="h-16 w-16 shrink-0 rounded border border-slate-200"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 line-clamp-1">
                      {product.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Qty: {quantity} · ${product.price.toFixed(2)} each
                    </p>
                  </div>
                  <span className="text-sm font-bold text-slate-900 shrink-0">
                    ${(product.price * quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Order Total & Pay with Stripe */}
        <div className="lg:col-span-4">
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sticky top-[108px]">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              Order Summary
            </h2>

            <div className="space-y-2 text-sm text-slate-700">
              <div className="flex justify-between">
                <span>Items Subtotal:</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping &amp; Handling:</span>
                <span className={shippingCost === 0 ? "text-emerald-700 font-semibold" : ""}>
                  {shippingCost === 0 ? "FREE" : `$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Tax (8%):</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <hr className="my-2 border-slate-200" />
              <div className="flex justify-between text-lg font-bold text-amazon-deal">
                <span>Order Total:</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-amazon-yellow py-3 px-4 text-sm font-bold text-slate-900 shadow-sm hover:bg-amazon-yellow-hover border border-[#FCD200] transition-colors disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Redirecting to
                  Payment...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" /> Place Order &amp; Pay with
                  Stripe
                </>
              )}
            </button>

            <div className="mt-4 flex items-start gap-2 rounded-md bg-slate-50 p-3 text-xs text-slate-600 border border-slate-200">
              <ShieldCheck className="h-4 w-4 text-amazon-teal shrink-0 mt-0.5" />
              <span>
                Your order is stored securely in Supabase and paid via Stripe
                Checkout. Cards are never handled by our servers.
              </span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1160px] px-4 py-12 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-amazon-navy" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
