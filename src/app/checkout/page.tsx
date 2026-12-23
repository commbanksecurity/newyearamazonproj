"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Lock, MapPin, Tag, UserRound, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import type { CartItem, GuestShippingDetails } from "@/types";
import { getProductSizing, isValidProductSize } from "@/lib/sizing";
import {
  CheckoutHeading, OrderSummary, LiveStripeCheckout,
  type CheckoutQuote, type LiveCheckoutSession,
} from "@/components/StripeCheckout";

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

const fieldClass = "mt-1.5 block w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-ozzy-ink outline-none placeholder:text-slate-400 focus:border-ozzy-primary focus:ring-2 focus:ring-emerald-100";
const labelClass = "block min-w-0 text-sm font-medium text-slate-700";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const buyNowId = searchParams.get("buyNow");
  const buyNowSize = searchParams.get("size")?.trim() || undefined;
  const qty = Number(searchParams.get("qty") || 1);
  const buyNowQty = Number.isInteger(qty) ? Math.min(999999, Math.max(1, qty)) : 1;
  const wasCancelled = searchParams.get("cancelled") === "true";
  const returnedSessionId = searchParams.get("session_id");
  const { items: cartItems, isHydrated } = useCart();
  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null);
  const [loadingBuyNow, setLoadingBuyNow] = useState(Boolean(buyNowId));
  const [submitting, setSubmitting] = useState(false);
  const [paymentSession, setPaymentSession] = useState<LiveCheckoutSession | null>(null);
  const [is3dsReturn, setIs3dsReturn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; percentOff: number } | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);

  useEffect(() => {
    if (!returnedSessionId || !/^cs_live_[A-Za-z0-9]+$/.test(returnedSessionId)) return;
    setPaymentSession({
      mode: "live",
      orderNumber: "",
      clientSecret: "",
      publishableKey: "",
      sessionId: returnedSessionId,
      audMinor: 0,
      items: [],
      subtotalMinor: 0,
      deliveryMinor: 0,
      taxMinor: 0,
    });
    setIs3dsReturn(true);
  }, [returnedSessionId]);
  const [shipping, setShipping] = useState<GuestShippingDetails>({
    fullName: "", email: "", phone: "", addressLine1: "", addressLine2: "",
    city: "", state: "NSW", postalCode: "", country: "AU",
  });
  const isAustralia = shipping.country === "AU";

  function changeField<K extends keyof GuestShippingDetails>(key: K, value: GuestShippingDetails[K]) {
    setShipping((prev) => ({ ...prev, [key]: value }));
  }

  function changeCountry(nextCountry: string) {
    setShipping((prev) => ({
      ...prev, country: nextCountry,
      state: nextCountry === "AU" ? (prev.country === "AU" ? prev.state : "NSW")
        : prev.country === "AU" ? "" : prev.state,
    }));
  }

  useEffect(() => {
    if (!buyNowId) { setBuyNowItem(null); setLoadingBuyNow(false); return; }
    let active = true;
    setBuyNowItem(null);
    setLoadingBuyNow(true);
    fetch(`/api/products/${encodeURIComponent(buyNowId)}`)
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        if (active && data?.product) {
          setBuyNowItem({
            product: data.product,
            quantity: buyNowQty,
            ...(buyNowSize ? { selectedSize: buyNowSize } : {}),
          });
        }
      })
      .catch(() => { if (active) setErrorMsg("Could not load the selected product."); })
      .finally(() => { if (active) setLoadingBuyNow(false); });
    return () => { active = false; };
  }, [buyNowId, buyNowQty, buyNowSize]);

  const activeItems = buyNowId ? (buyNowItem ? [buyNowItem] : []) : cartItems;
  const itemMissingSize = activeItems.find((it) => {
    const sizing = getProductSizing({
      name: it.product.name,
      category_slug: it.product.category_slug,
      subcategory: it.product.subcategory ?? "",
    });
    return Boolean(sizing && !isValidProductSize({
      name: it.product.name,
      category_slug: it.product.category_slug,
      subcategory: it.product.subcategory ?? "",
    }, it.selectedSize));
  });
  const items = activeItems.map(({ product, quantity, selectedSize }) => {
    const baseUnitMinor = Math.round(product.price * 100);
    const discountedUnitMinor = appliedPromo
      ? Math.max(1, Math.round((baseUnitMinor * (100 - appliedPromo.percentOff)) / 100))
      : baseUnitMinor;
    return {
      id: product.id,
      name: product.name,
      image: product.image_url,
      unitMinor: baseUnitMinor,
      discountedUnitMinor,
      quantity,
      ...(selectedSize ? { size: selectedSize } : {}),
    };
  });
  const baseSubtotalMinor = items.reduce((sum, item) => sum + item.unitMinor * item.quantity, 0);
  const subtotalMinor = items.reduce((sum, item) => sum + item.discountedUnitMinor * item.quantity, 0);
  const discountMinor = Math.max(0, baseSubtotalMinor - subtotalMinor);
  const deliveryMinor = subtotalMinor >= 10000 || subtotalMinor === 0 ? 0 : 599;
  const quote: CheckoutQuote = {
    items: items.map(({ id, name, image, unitMinor, quantity, size }) => ({
      id,
      name,
      image,
      unitMinor,
      quantity,
      ...(size ? { size } : {}),
    })),
    baseSubtotalMinor,
    subtotalMinor,
    discountMinor,
    promoCode: appliedPromo?.code ?? null,
    promoPercentOff: appliedPromo?.percentOff ?? 0,
    deliveryMinor,
    taxMinor: 0,
    audMinor: subtotalMinor + deliveryMinor,
  };

  async function handleApplyPromo() {
    const code = promoInput.trim();
    if (!code || promoLoading) return;
    setPromoError(null);
    setPromoLoading(true);
    try {
      const res = await fetch("/api/checkout/promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setAppliedPromo(null);
        setPromoError(data.error || "Invalid promo code. Please check and try again.");
        return;
      }
      setAppliedPromo({ code: data.code, percentOff: data.percentOff });
      setPromoInput("");
      setPromoError(null);
    } catch {
      setPromoError("Unable to verify promo code right now.");
    } finally {
      setPromoLoading(false);
    }
  }

  function handleRemovePromo() {
    setAppliedPromo(null);
    setPromoError(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    if (itemMissingSize) {
      setErrorMsg("Please select a size for all garments, shoes, and sized items before checking out.");
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: activeItems.map((it) => ({
            productId: it.product.id,
            quantity: it.quantity,
            ...(it.selectedSize ? { size: it.selectedSize } : {}),
          })),
          shipping,
          ...(appliedPromo ? { promoCode: appliedPromo.code } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start checkout.");
      if (data.mode !== "live" || typeof data.orderNumber !== "string" || !data.clientSecret || !data.sessionId || !data.publishableKey ||
          !Array.isArray(data.items) || !Number.isSafeInteger(data.audMinor)) {
        throw new Error("Unable to prepare checkout. Please try again.");
      }
       setIs3dsReturn(false);
      setPaymentSession(data);
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
      setSubmitting(false);
    }
  }
  if (paymentSession) {
    return (
      <LiveStripeCheckout
        session={paymentSession}
        clearBagOnSuccess={!buyNowId}
        initialCheckOnly={is3dsReturn}
        onBack={() => {
          setPaymentSession(null);
          setIs3dsReturn(false);
          setSubmitting(false);
          setErrorMsg(null);
        }}
      />
    );
  }

  if (!isHydrated || loadingBuyNow) return <LoadingCheckout />;

  if (activeItems.length === 0) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-12">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-ozzy-ink">Your shopping bag is empty</h1>
          {errorMsg && <p className="mt-3 text-sm text-rose-800">{errorMsg}</p>}
          <Link href="/products" className="mt-6 inline-flex rounded-lg bg-ozzy-primary px-6 py-3 text-sm font-semibold text-white">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1760px] px-4 sm:px-6 py-8 sm:py-10">
      <CheckoutHeading step="details" />
      <Link href={buyNowId ? "/products" : "/cart"} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-ozzy-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {buyNowId ? "Continue shopping" : "Back to shopping bag"}
      </Link>

      {itemMissingSize && (
        <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900">
          <span className="flex items-center gap-2 font-medium">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            Please select a size for &ldquo;{itemMissingSize.product.name}&rdquo; before paying.
          </span>
          <Link
            href={`/products/${encodeURIComponent(itemMissingSize.product.id)}`}
            className="font-semibold text-ozzy-primary underline hover:text-ozzy-primary-hover"
          >
            Select size
          </Link>
        </div>
      )}

      {(wasCancelled || errorMsg) && (
        <div role="alert" className="mb-5 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {errorMsg || "Payment cancelled. Review your details to continue."}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]" autoComplete="off">
        <div className="min-w-0 space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-4 text-lg font-bold text-ozzy-ink">
              <UserRound className="h-5 w-5 text-ozzy-primary" aria-hidden="true" /> Contact details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass + " sm:col-span-2"}>
                Full name
                <input className={fieldClass} type="text" value={shipping.fullName} onChange={(e) => changeField("fullName", e.target.value)} required placeholder="Full name" />
              </label>
              <label className={labelClass}>
                Email address
                <input className={fieldClass} type="email" value={shipping.email} onChange={(e) => changeField("email", e.target.value)} required placeholder="name@example.com" />
              </label>
              <label className={labelClass}>
                Phone number
                <input className={fieldClass} type="tel" value={shipping.phone} onChange={(e) => changeField("phone", e.target.value)} required placeholder="Phone number" />
              </label>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-4 text-lg font-bold text-ozzy-ink">
              <MapPin className="h-5 w-5 text-ozzy-primary" aria-hidden="true" /> Delivery address
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass + " sm:col-span-2"}>
                Country / region
                <select className={fieldClass} value={shipping.country} onChange={(e) => changeCountry(e.target.value)}>
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.name}</option>
                  ))}
                </select>
              </label>
              <label className={labelClass + " sm:col-span-2"}>
                Street address
                <input className={fieldClass} value={shipping.addressLine1} onChange={(e) => changeField("addressLine1", e.target.value)} required placeholder="Street address" />
              </label>
              <label className={labelClass + " sm:col-span-2"}>
                Apartment / unit (optional)
                <input className={fieldClass} value={shipping.addressLine2} onChange={(e) => changeField("addressLine2", e.target.value)} placeholder="Apartment, suite, unit" />
              </label>
              <label className={labelClass}>
                {isAustralia ? "Suburb / city" : "City"}
                <input className={fieldClass} value={shipping.city} onChange={(e) => changeField("city", e.target.value)} required placeholder="City" />
              </label>
              <label className={labelClass}>
                {isAustralia ? "State / territory" : "State / region"}
                {isAustralia ? (
                  <select className={fieldClass} value={shipping.state} onChange={(e) => changeField("state", e.target.value)} required>
                    {AUSTRALIAN_STATES.map((st) => (
                      <option key={st.code} value={st.code}>{st.label}</option>
                    ))}
                  </select>
                ) : (
                  <input className={fieldClass} value={shipping.state} onChange={(e) => changeField("state", e.target.value)} required placeholder="State or region" />
                )}
              </label>
              <label className={labelClass}>
                Postcode
                <input className={fieldClass} value={shipping.postalCode} onChange={(e) => changeField("postalCode", e.target.value)} required placeholder="Postcode" />
              </label>
            </div>
          </section>
        </div>

        <OrderSummary
          quote={quote}
          live={true}
          promoSlot={
            <div>
              <label htmlFor="checkout-promo-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Promo code
              </label>
              {appliedPromo ? (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-ozzy-primary">
                    <Tag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {appliedPromo.code} applied ({appliedPromo.percentOff}% off)
                  </span>
                  <button
                    type="button"
                    onClick={handleRemovePromo}
                    aria-label="Remove promo code"
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium text-slate-600 hover:bg-emerald-100 hover:text-ozzy-ink"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" /> Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    id="checkout-promo-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      if (promoError) setPromoError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void handleApplyPromo();
                      }
                    }}
                    placeholder="Enter promo code"
                    maxLength={40}
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-ozzy-ink uppercase placeholder:normal-case placeholder:text-slate-400 outline-none focus:border-ozzy-primary focus:ring-2 focus:ring-emerald-100"
                  />
                  <button
                    type="button"
                    disabled={promoLoading || !promoInput.trim()}
                    onClick={() => { void handleApplyPromo(); }}
                    className="shrink-0 rounded-lg border border-ozzy-primary bg-white px-4 py-2 text-xs font-semibold text-ozzy-primary hover:bg-emerald-50 disabled:opacity-50 transition-colors"
                  >
                    {promoLoading ? "Checking…" : "Apply"}
                  </button>
                </div>
              )}
              {promoError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                  {promoError}
                </p>
              )}
            </div>
          }
        >
          <button
            type="submit"
            disabled={submitting || Boolean(itemMissingSize)}
            className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-ozzy-primary px-4 py-3 text-sm font-semibold text-white hover:bg-ozzy-primary-hover disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Preparing payment…
              </>
            ) : (
              <>
                Continue to payment <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Card details handled by Stripe
          </p>
        </OrderSummary>
      </form>
    </div>
  );
}

function LoadingCheckout() {
  return (
    <div className="mx-auto max-w-[1760px] px-4 py-16 text-center">
      <Loader2 className="mx-auto h-8 w-8 animate-spin text-ozzy-primary" aria-label="Loading checkout" />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<LoadingCheckout />}>
      <CheckoutContent />
    </Suspense>
  );
}
