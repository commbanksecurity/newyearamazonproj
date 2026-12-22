"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ProductImage } from "@/components/ProductImage";
import { CartItem, GuestShippingDetails } from "@/types";
import { SandboxStripeCheckout, type SandboxSession } from "@/components/SandboxStripeCheckout";

const FREE_SHIPPING_THRESHOLD = 100;
const STANDARD_SHIPPING_FEE = 5.99;
const ESTIMATED_TAX_RATE = 0.08;

const AUSTRALIAN_STATES = [
  { code: "NSW", label: "New South Wales (NSW)" },
  { code: "VIC", label: "Victoria (VIC)" },
  { code: "QLD", label: "Queensland (QLD)" },
  { code: "WA", label: "Western Australia (WA)" },
  { code: "SA", label: "South Australia (SA)" },
  { code: "TAS", label: "Tasmania (TAS)" },
  { code: "ACT", label: "Australian Capital Territory (ACT)" },
  { code: "NT", label: "Northern Territory (NT)" },
];

const COUNTRIES = [
  { code: "AU", name: "Australia" },
  { code: "NZ", name: "New Zealand" },
  { code: "GB", name: "United Kingdom" },
  { code: "US", name: "United States" },
  { code: "CA", name: "Canada" },
  { code: "SG", name: "Singapore" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "IN", name: "India" },
  { code: "PK", name: "Pakistan" },
  { code: "AE", name: "United Arab Emirates" },
];

function CheckoutContent() {
  const searchParams = useSearchParams();
  const buyNowId = searchParams.get("buyNow");
  const buyNowQty = Math.max(1, Number(searchParams.get("qty") || 1));
  const wasCancelled = searchParams.get("cancelled") === "true";

  const { items: cartItems, isHydrated } = useCart();

  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null);
  const [loadingBuyNow, setLoadingBuyNow] = useState(Boolean(buyNowId));
  const [submitting, setSubmitting] = useState(false);
  const [paymentSession, setPaymentSession] = useState<SandboxSession | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [shipping, setShipping] = useState<GuestShippingDetails>({
    fullName: "",
    email: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "NSW",
    postalCode: "",
    country: "AU",
  });

  const isAustralia = shipping.country === "AU";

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

  const handleCountryChange = (nextCountry: string) => {
    setShipping((prev) => ({
      ...prev,
      country: nextCountry,
      state:
        nextCountry === "AU"
          ? AUSTRALIAN_STATES.some((s) => s.code === prev.state)
            ? prev.state
            : "NSW"
          : prev.country === "AU"
          ? ""
          : prev.state,
    }));
  };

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
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not start checkout");
      }

      if (!data.clientSecret || !data.sessionId || !data.publishableKey) {
        throw new Error("Missing sandbox payment session");
      }
      setPaymentSession(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Something went wrong."
      );
      setSubmitting(false);
    }
  };

  if (paymentSession) return <SandboxStripeCheckout session={paymentSession} />;

  if (!isHydrated || loadingBuyNow) {
    return (
      <div className="mx-auto max-w-[1160px] px-4 py-16 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-ozzy-primary" />
      </div>
    );
  }

  if (activeItems.length === 0) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <h1 className="text-xl font-bold text-ozzy-ink">
            No items ready for checkout
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Add products to your shopping bag first, then return here for fast
            guest checkout.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-full bg-ozzy-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-ozzy-primary-hover"
          >
            Browse Catalogue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1240px] px-4 sm:px-6 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ozzy-ink">
            Express Guest Checkout
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {process.env.NEXT_PUBLIC_VERCEL_ENV === "preview"
              ? "Sandbox checkout — enter sample delivery details only."
              : "Enter your delivery details below to continue."}
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-ozzy-primary">
          <Lock className="h-3.5 w-3.5" /> 256-Bit SSL Encrypted
        </div>
      </div>

      {wasCancelled && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            Your payment was cancelled. Your bag items are safely kept—review
            your details and try again whenever you&apos;re ready.
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left: Australian-First Guest Delivery Details */}
        <div className="lg:col-span-8 space-y-6">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-ozzy-ink flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ozzy-primary text-xs font-bold text-white">
                  1
                </span>
                Contact &amp; Delivery Address
              </h2>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-ozzy-primary">
                <MapPin className="h-3.5 w-3.5" />
                {isAustralia ? "Australia-Wide Delivery" : "International Delivery"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Country / Region *
                </label>
                <select
                  value={shipping.country}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-ozzy-ink focus:border-ozzy-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Liam Henderson"
                  value={shipping.fullName}
                  onChange={(e) =>
                    setShipping({ ...shipping, fullName: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ozzy-ink placeholder:text-slate-400 focus:border-ozzy-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address (for receipt &amp; tracking) *
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="liam@example.com.au"
                  value={shipping.email}
                  onChange={(e) =>
                    setShipping({ ...shipping, email: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ozzy-ink placeholder:text-slate-400 focus:border-ozzy-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile / Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder={isAustralia ? "+61 412 345 678" : "+1 555 234 5678"}
                  value={shipping.phone}
                  onChange={(e) =>
                    setShipping({ ...shipping, phone: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ozzy-ink placeholder:text-slate-400 focus:border-ozzy-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  autoComplete="address-line1"
                  placeholder={
                    isAustralia ? "42 George Street" : "123 High Street"
                  }
                  value={shipping.addressLine1}
                  onChange={(e) =>
                    setShipping({ ...shipping, addressLine1: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ozzy-ink placeholder:text-slate-400 focus:border-ozzy-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Unit, Apartment, or Building (Optional)
                </label>
                <input
                  type="text"
                  autoComplete="address-line2"
                  placeholder="Unit 8, Level 3"
                  value={shipping.addressLine2}
                  onChange={(e) =>
                    setShipping({ ...shipping, addressLine2: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ozzy-ink placeholder:text-slate-400 focus:border-ozzy-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAustralia ? "Suburb / City *" : "City *"}
                </label>
                <input
                  type="text"
                  required
                  autoComplete="address-level2"
                  placeholder={isAustralia ? "Sydney" : "Auckland"}
                  value={shipping.city}
                  onChange={(e) =>
                    setShipping({ ...shipping, city: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ozzy-ink placeholder:text-slate-400 focus:border-ozzy-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAustralia ? "State / Territory *" : "State / Region *"}
                </label>
                {isAustralia ? (
                  <select
                    required
                    value={shipping.state}
                    onChange={(e) =>
                      setShipping({ ...shipping, state: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-ozzy-ink focus:border-ozzy-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                  >
                    {AUSTRALIAN_STATES.map((st) => (
                      <option key={st.code} value={st.code}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    autoComplete="address-level1"
                    placeholder="State, Province, or Region"
                    value={shipping.state}
                    onChange={(e) =>
                      setShipping({ ...shipping, state: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ozzy-ink placeholder:text-slate-400 focus:border-ozzy-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                  />
                )}
              </div>

              <div className="sm:col-span-2 sm:max-w-[240px]">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Postcode *
                </label>
                <input
                  type="text"
                  required
                  autoComplete="postal-code"
                  placeholder={isAustralia ? "2000" : "Postal Code"}
                  value={shipping.postalCode}
                  onChange={(e) =>
                    setShipping({ ...shipping, postalCode: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ozzy-ink placeholder:text-slate-400 focus:border-ozzy-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                />
              </div>
            </div>
          </section>

          {/* Review Items */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-ozzy-ink mb-4 flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ozzy-primary text-xs font-bold text-white">
                2
              </span>
              Review Your Items ({activeItems.reduce((s, i) => s + i.quantity, 0)})
            </h2>

            <div className="divide-y divide-slate-100">
              {activeItems.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-3.5 py-3">
                  <ProductImage
                    src={product.image_url}
                    alt={product.name}
                    className="h-16 w-16 shrink-0 rounded-xl border border-slate-100"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ozzy-ink line-clamp-1">
                      {product.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Qty: {quantity} × US${product.price.toFixed(2)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-ozzy-ink shrink-0">
                    US${(product.price * quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sticky top-[132px]">
            <h2 className="text-base font-bold text-ozzy-ink mb-4">
              Order Summary
            </h2>

            <div className="space-y-2.5 text-sm text-slate-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-medium text-ozzy-ink">
                  US${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span
                  className={
                    shippingCost === 0
                      ? "text-ozzy-primary font-semibold"
                      : "font-medium text-ozzy-ink"
                  }
                >
                  {shippingCost === 0 ? "FREE" : `US$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated tax (sandbox)</span>
                <span className="font-medium text-ozzy-ink">
                  US${tax.toFixed(2)}
                </span>
              </div>
              <hr className="my-3 border-slate-100" />
              <div className="flex justify-between text-lg font-extrabold text-ozzy-ink">
                <span>Total</span>
                <span>US${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-ozzy-primary py-3.5 px-4 text-sm font-semibold text-white shadow-sm hover:bg-ozzy-primary-hover transition-colors disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Processing
                  Order...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" /> Review AUD Total &amp; Pay
                </>
              )}
            </button>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-500 border border-slate-100">
              <ShieldCheck className="h-4 w-4 text-ozzy-primary shrink-0 mt-0.5" />
              <span>
                The AUD total is shown before payment.
                Card details are never stored on our servers.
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
        <div className="mx-auto max-w-[1160px] px-4 py-16 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-ozzy-primary" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
