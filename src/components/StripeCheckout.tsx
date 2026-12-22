"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Check, CheckCircle2, CreditCard, Loader2, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ProductImage } from "@/components/ProductImage";

export interface QuoteItem {
  id: string;
  name: string;
  image: string;
  quantity: number;
  unitMinor: number;
}
export interface CheckoutQuote {
  items: QuoteItem[];
  baseSubtotalMinor?: number;
  subtotalMinor: number;
  discountMinor?: number;
  promoCode?: string | null;
  promoPercentOff?: number;
  deliveryMinor: number;
  taxMinor: number;
  audMinor: number;
}
export interface LiveCheckoutSession extends CheckoutQuote {
  orderNumber: string;
  clientSecret: string;
  publishableKey: string;
  sessionId: string;
  token: string;
  audMinor: number;
  mode: "live";
  audShippingMinor?: number;
}

const aud = (amount: number) =>
  `$${(amount / 100).toLocaleString("en-AU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export function CheckoutHeading({ step }: { step: "details" | "payment" | "complete" }) {
  const steps = ["Details", "Payment", "Confirmation"];
  const current = step === "details" ? 0 : step === "payment" ? 1 : 2;
  return (
    <div className="mb-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ozzy-ink">Secure checkout</h1>
          <p className="mt-1 text-sm text-slate-500">Guest checkout · No account required</p>
        </div>
      </div>
      <ol className="mt-6 grid grid-cols-3 items-center gap-2 sm:flex sm:gap-4" aria-label="Checkout progress">
        {steps.map((label, index) => (
          <li key={label} aria-current={index === current ? "step" : undefined}
            className="flex min-w-0 flex-1 items-center justify-center sm:justify-start gap-2 sm:gap-4 last:flex-none">
            <span className={`flex shrink-0 flex-col sm:flex-row items-center gap-1.5 text-xs sm:gap-2 sm:text-sm font-semibold ${index <= current ? "text-ozzy-primary" : "text-slate-500"}`}>
              <span className={`flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full ${index <= current ? "bg-ozzy-primary text-white" : "bg-slate-200 text-slate-600"}`}>
                {index < current ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
              </span>
              {label}
            </span>
            {index < 2 && <span className="hidden h-px flex-1 bg-slate-200 sm:block" />}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function OrderSummary({ quote, session, promoSlot, children }: {
  quote: CheckoutQuote;
  session?: LiveCheckoutSession;
  promoSlot?: ReactNode;
  children?: ReactNode;
  live?: boolean;
}) {
  const activeQuote = session ?? quote;
  const discountMinor = activeQuote.discountMinor ?? 0;
  const displaySubtotalMinor =
    discountMinor > 0 && activeQuote.baseSubtotalMinor
      ? activeQuote.baseSubtotalMinor
      : activeQuote.subtotalMinor;
  const deliveryMinor = session?.audShippingMinor ?? quote.deliveryMinor;

  return (
    <aside aria-label="Order summary" className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-lg font-bold text-ozzy-ink">
        <ShoppingBag className="h-5 w-5 text-ozzy-primary" aria-hidden="true" /> Order summary
      </h2>
      <div className="mt-4 max-h-[340px] overflow-y-auto divide-y divide-slate-100">
        {quote.items.map((item, index) => (
          <div key={`${item.id}-${index}`} className="flex items-start gap-3 py-3">
            <ProductImage src={item.image} alt={item.name} className="h-16 w-16 shrink-0 rounded-md border border-slate-100" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-5 text-ozzy-ink break-words">{item.name}</p>
              <p className="mt-1 text-xs text-slate-500">Qty {item.quantity}</p>
              <p className="mt-1 text-sm font-semibold">{aud(item.unitMinor * item.quantity)}</p>
            </div>
          </div>
        ))}
      </div>
      {promoSlot && (
        <div className="border-t border-slate-200 pt-4 pb-1">
          {promoSlot}
        </div>
      )}
      <dl className="mt-3 space-y-3 border-t border-slate-200 pt-4 text-sm text-slate-600">
        <div className="flex justify-between gap-3">
          <dt>Items subtotal</dt>
          <dd className="font-medium text-ozzy-ink">{aud(displaySubtotalMinor)}</dd>
        </div>
        {discountMinor > 0 && (
          <div className="flex justify-between gap-3 text-ozzy-primary">
            <dt className="font-medium">
              Promo{activeQuote.promoCode ? ` (${activeQuote.promoCode}` : ""}
              {activeQuote.promoPercentOff ? ` · ${activeQuote.promoPercentOff}% off` : ""}
              {activeQuote.promoCode ? ")" : ""}
            </dt>
            <dd className="font-bold">-{aud(discountMinor)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-3">
          <dt>Delivery</dt>
          <dd className="font-medium text-ozzy-ink">
            {deliveryMinor === 0 ? "FREE" : aud(deliveryMinor)}
          </dd>
        </div>
      </dl>
      <div className="mt-4 rounded-lg bg-ozzy-primary-soft p-4">
        <p className="text-xs font-semibold text-ozzy-primary">Total payable (AUD)</p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight text-ozzy-primary">
          {aud(session ? session.audMinor : quote.audMinor)}
        </p>
        <p className="mt-2 text-xs leading-5 text-slate-600">
          All prices are in Australian dollars (AUD). Free delivery over $100 all over Australia.
        </p>
      </div>
      {children}
    </aside>
  );
}
type Embedded = { mount: (node: HTMLElement) => void; destroy: () => void };
type StripeFactory = (key: string) => {
  initEmbeddedCheckout: (options: {
    clientSecret: string;
    onComplete: () => void;
  }) => Promise<Embedded>;
};
let loadingStripe: Promise<StripeFactory> | undefined;
function stripeJs() {
  const current = (window as Window & { Stripe?: StripeFactory }).Stripe;
  if (current) return Promise.resolve(current);
  if (!loadingStripe) {
    loadingStripe = new Promise<StripeFactory>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://js.stripe.com/v3/";
      script.async = true;
      script.onload = () => {
        const factory = (window as Window & { Stripe?: StripeFactory }).Stripe;
        if (factory) resolve(factory);
        else { script.remove(); reject(new Error("Stripe unavailable")); }
      };
      script.onerror = () => { script.remove(); reject(new Error("Stripe unavailable")); };
      document.head.appendChild(script);
    }).catch((err) => { loadingStripe = undefined; throw err; });
  }
  return loadingStripe;
}

export function LiveStripeCheckout({ session, onBack, clearBagOnSuccess = true }: { session: LiveCheckoutSession; onBack: () => void; clearBagOnSuccess?: boolean }) {
  const { clearCart, saveOrderNumber } = useCart();
  const container = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "checking" | "verified" | "waiting" | "expired" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const finalized = useRef(false);
  const [paid, setPaid] = useState<{ paidMinor: number; orderNumber: string } | null>(null);

  useEffect(() => {
    let active = true;
    let checkout: Embedded | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const verify = async (n = 0) => {
      try {
        const response = await fetch("/api/checkout/status", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: session.sessionId, token: session.token }),
        });
        const result = await response.json();
        if (!active) return;
        if (response.ok && result.status === "EXPIRED") { setPhase("expired"); return; }
        if (response.ok && result.verified === true) {
          if (!Number.isSafeInteger(result.paidMinor) || result.paidMinor <= 0 ||
              result.paidMinor !== session.audMinor ||
              typeof result.orderNumber !== "string" || !/^STR-[A-F0-9]{10}$/.test(result.orderNumber)) {
            setPhase("waiting"); return;
          }
          if (!finalized.current) {
            finalized.current = true;
            saveOrderNumber(result.orderNumber);
            if (clearBagOnSuccess) clearCart();
          }
          setPaid({ paidMinor: result.paidMinor, orderNumber: result.orderNumber });
          setPhase("verified");
          return;
        }
      } catch { /* Retry until the polling window ends. */ }
      if (!active) return;
      if (n >= 19) setPhase("waiting");
      else timer = setTimeout(() => { void verify(n + 1); }, 3000);
    };

    if (attempt > 0) {
      setPhase("checking");
      void verify();
    } else {
      void stripeJs().then(async (factory) => {
        if (!active) return;
        checkout = await factory(session.publishableKey).initEmbeddedCheckout({
          clientSecret: session.clientSecret,
          onComplete: () => {
            if (!active) return;
            checkout?.destroy();
            checkout = undefined;
            setPhase("checking");
            void verify();
          },
        });
        if (!active) { checkout.destroy(); return; }
        if (!container.current) throw new Error("Missing checkout container");
        checkout.mount(container.current);
        setPhase("ready");
      }).catch(() => { if (active) setPhase("error"); });
    }
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
      checkout?.destroy();
    };
  }, [session, attempt, clearCart, saveOrderNumber, clearBagOnSuccess]);

  useEffect(() => {
    if (phase === "checking" || phase === "verified" || phase === "waiting") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [phase]);

  async function cancelAndReturn() {
    if (cancelling) return;
    setCancelling(true);
    setCancelError(null);
    try {
      const response = await fetch("/api/checkout/cancel", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.sessionId, token: session.token }),
      });
      const result = await response.json();
      if (!response.ok || result.cancelled !== true) {
        throw new Error(result.error || "Unable to cancel safely. Check order status.");
      }
      onBack();
    } catch (err) {
      setCancelError(err instanceof Error ? err.message : "Unable to cancel safely.");
    } finally {
      setCancelling(false);
    }
  }

  if (phase === "verified") {
    return (
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 py-8 sm:py-10">
        <CheckoutHeading step="complete" />
        <div className="mx-auto max-w-[640px] rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 text-center shadow-sm" role="status">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-ozzy-primary">
            <CheckCircle2 className="h-11 w-11" aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-2xl sm:text-3xl font-extrabold tracking-tight text-ozzy-ink">Thank you!</h2>
          <p className="mt-2 text-base text-slate-600">Your payment is complete.</p>
          {paid && <p className="mt-3 text-sm font-semibold text-ozzy-ink">Order reference: {paid.orderNumber}</p>}
          <div className="mt-6 rounded-xl bg-slate-50 px-5 py-5">
            <p className="text-sm font-medium text-slate-600">Payment amount</p>
            <p className="mt-1 text-3xl font-extrabold text-ozzy-primary">{aud(paid ? paid.paidMinor : session.audMinor)}</p>
          </div>
          <p className="mt-3 text-sm text-slate-500">Keep your order reference to <Link href="/orders" className="font-semibold text-ozzy-primary underline">track your order</Link>.</p>
          <Link href="/products" className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-ozzy-primary px-5 py-3 text-sm font-semibold text-white hover:bg-ozzy-primary-hover">
            <ShoppingBag className="h-4 w-4" aria-hidden="true" /> Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1240px] px-4 sm:px-6 py-8 sm:py-10">
      <CheckoutHeading step="payment" />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section className="order-2 lg:order-1 min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-4">
            <CreditCard className="h-5 w-5 text-ozzy-primary" aria-hidden="true" />
            <h2 className="text-lg font-bold text-ozzy-ink">Payment details</h2>
          </div>
          <div aria-live="polite">
            {phase === "loading" && (
              <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-600">
                <Loader2 className="h-5 w-5 animate-spin text-ozzy-primary" aria-hidden="true" /> Loading secure payment…
              </div>
            )}
            {phase === "checking" && (
              <div className="py-16 text-center">
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-ozzy-primary" aria-hidden="true" />
                <h3 className="mt-4 font-bold">Confirming your payment…</h3>
                <p className="mt-2 text-sm text-slate-500">Please keep this page open.</p>
              </div>
            )}
            {phase === "waiting" && (
              <div className="py-12 text-center">
                <h3 className="font-bold">Payment confirmation is pending</h3>
                <p className="mt-2 text-sm text-slate-600">Please check the status again. Do not submit another payment.</p>
                <button type="button" className="mt-5 rounded-lg bg-ozzy-primary px-6 py-3 text-sm font-semibold text-white" onClick={() => setAttempt((n) => n + 1)}>
                  Check status
                </button>
              </div>
            )}
            {phase === "expired" && (
              <div className="py-12 text-center">
                <h3 className="font-bold">Checkout expired</h3>
                <p className="mt-2 text-sm text-slate-600">No payment was confirmed. Return to checkout to start again.</p>
                <button type="button" className="mt-5 rounded-lg bg-ozzy-primary px-6 py-3 text-sm font-semibold text-white" onClick={onBack}>
                  Back to details
                </button>
              </div>
            )}
            {phase === "error" && (
              <div className="py-10 text-center">
                <h3 className="font-bold text-rose-800">Unable to load payment form</h3>
                <p className="mt-2 text-sm text-slate-600">Cancel this payment session before returning to checkout.</p>
                <button type="button" className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold" disabled={cancelling} onClick={() => { void cancelAndReturn(); }}>
                  <ArrowLeft className="h-4 w-4" /> {cancelling ? "Cancelling…" : "Back to details"}
                </button>
                {cancelError && <p role="alert" className="mt-3 text-sm text-rose-800">{cancelError}</p>}
                <button type="button" disabled={cancelling} className="mt-3 block mx-auto text-sm font-semibold text-ozzy-primary underline" onClick={() => setAttempt((n) => n + 1)}>
                  Check payment status
                </button>
              </div>
            )}
          </div>
          <div ref={container} hidden={phase !== "ready" && phase !== "loading"} />
        </section>
        <div className="order-1 lg:order-2 min-w-0">
          <OrderSummary quote={session} session={session} live={true}>
            <p className="mt-3 text-xs text-slate-500 break-all">Order reference: {session.orderNumber}</p>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}

