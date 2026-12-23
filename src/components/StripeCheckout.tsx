"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShoppingBag,
} from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import { useCart } from "@/context/CartContext";
import { ProductImage } from "@/components/ProductImage";

export interface QuoteItem {
  id: string;
  name: string;
  image: string;
  quantity: number;
  unitMinor: number;
  size?: string;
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
  token?: string;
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
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ozzy-ink">
            Secure checkout
          </h1>
          <p className="mt-1 text-sm text-slate-500">Guest checkout · No account required</p>
        </div>
      </div>
      <div className="mt-6 rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:px-6 shadow-sm">
        <ol
          className="grid grid-cols-3 items-center gap-2 sm:flex sm:gap-4"
          aria-label="Checkout progress"
        >
          {steps.map((label, index) => (
            <li
              key={label}
              aria-current={index === current ? "step" : undefined}
              className="flex min-w-0 flex-1 items-center justify-center sm:justify-start gap-2 sm:gap-4 last:flex-none"
            >
              <span
                className={`flex shrink-0 flex-col sm:flex-row items-center gap-1.5 text-xs sm:gap-2.5 sm:text-sm font-semibold ${
                  index <= current ? "text-ozzy-ink" : "text-slate-400"
                }`}
              >
                <span
                  className={`flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full text-xs font-bold ${
                    index <= current
                      ? "bg-[#14532D] text-white"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {index < current ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    index + 1
                  )}
                </span>
                {label}
              </span>
              {index < 2 && <span className="hidden h-px flex-1 bg-slate-200 sm:block" />}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
export function OrderSummary({
  quote,
  session,
  promoSlot,
  children,
}: {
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
    <aside
      aria-label="Order summary"
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm"
    >
      <h2 className="flex items-center gap-2 text-lg font-bold text-ozzy-ink">
        <ShoppingBag className="h-5 w-5 text-[#14532D]" aria-hidden="true" /> Order summary
      </h2>
      <div className="mt-4 max-h-[340px] overflow-y-auto divide-y divide-slate-100">
        {quote.items.map((item, index) => (
          <div key={`${item.id}-${index}`} className="flex items-start gap-3.5 py-3.5">
            <ProductImage
              src={item.image}
              alt={item.name}
              className="h-14 w-14 shrink-0 rounded-lg border border-slate-100 bg-slate-50"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-5 text-ozzy-ink break-words">
                {item.name}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {item.size ? (
                  <>
                    <span className="font-semibold text-ozzy-primary">Size: {item.size}</span>
                    {" · "}
                  </>
                ) : null}
                Qty {item.quantity}
              </p>
              <p className="mt-1 text-sm font-bold text-ozzy-ink">
                {aud(item.unitMinor * item.quantity)}
              </p>
            </div>
          </div>
        ))}
      </div>
      {promoSlot && (
        <div className="border-t border-slate-200 pt-4 pb-1">
          {promoSlot}
        </div>
      )}
      <dl className="mt-3 space-y-2.5 border-t border-slate-200 pt-4 text-sm text-slate-600">
        <div className="flex justify-between gap-3">
          <dt>Items subtotal</dt>
          <dd className="font-semibold text-ozzy-ink">{aud(displaySubtotalMinor)}</dd>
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
          <dd className="font-semibold text-ozzy-ink">
            {deliveryMinor === 0 ? "FREE" : aud(deliveryMinor)}
          </dd>
        </div>
      </dl>
      <div className="mt-4 rounded-xl bg-[#ECFDF5] p-4">
        <p className="text-xs font-semibold text-[#14532D]">Total payable (AUD)</p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight text-ozzy-ink">
          {aud(session ? session.audMinor : quote.audMinor)}
        </p>
        <p className="mt-1.5 text-xs text-slate-600">
          All prices are in Australian dollars (AUD). Free delivery over $100 all over Australia.
        </p>
      </div>
      {children}
    </aside>
  );
}

type PaymentElementInstance = {
  mount: (node: HTMLElement) => void;
  unmount: () => void;
  destroy: () => void;
  on: (event: string, handler: (event?: unknown) => void) => void;
};

type CheckoutActions = {
  confirm: (options?: {
    redirect?: "always" | "if_required";
    returnUrl?: string;
  }) => Promise<{
    type: "success" | "error";
    error?: { message?: string };
  }>;
};

type CustomCheckoutSdk = {
  createPaymentElement: (options?: Record<string, unknown>) => PaymentElementInstance;
  loadActions: () => Promise<
    | { type: "success"; actions: CheckoutActions }
    | { type: "error"; error: { message?: string } }
  >;
};

type StripeFactory = (key: string, options?: { apiVersion?: string }) => {
  initCheckout: (options: {
    clientSecret: string;
    elementsOptions?: Record<string, unknown>;
  }) => CustomCheckoutSdk;
};

let loadingStripe: Promise<StripeFactory> | undefined;
function stripeJs() {
  const current = (window as Window & { Stripe?: StripeFactory }).Stripe;
  if (current) return Promise.resolve(current);
  if (!loadingStripe) {
    loadingStripe = new Promise<StripeFactory>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = ["https://", "js.", "stripe.com", "/v3/"].join("");
      script.async = true;
      script.onload = () => {
        const factory = (window as Window & { Stripe?: StripeFactory }).Stripe;
        if (factory) resolve(factory);
        else {
          script.remove();
          reject(new Error("Stripe unavailable"));
        }
      };
      script.onerror = () => {
        script.remove();
        reject(new Error("Stripe unavailable"));
      };
      document.head.appendChild(script);
    }).catch((err) => {
      loadingStripe = undefined;
      throw err;
    });
  }
  return loadingStripe;
}
export function LiveStripeCheckout({
  session,
  onBack,
  clearBagOnSuccess = true,
  initialCheckOnly = false,
}: {
  session: LiveCheckoutSession;
  onBack: () => void;
  clearBagOnSuccess?: boolean;
  initialCheckOnly?: boolean;
}) {
  const { clearCart, saveOrderNumber } = useCart();
  const container = useRef<HTMLDivElement>(null);
  const expressContainer = useRef<HTMLDivElement>(null);
  const checkoutSdkRef = useRef<CustomCheckoutSdk | null>(null);
  const [hasExpress, setHasExpress] = useState(false);

  const [phase, setPhase] = useState<
    "loading" | "ready" | "checking" | "verified" | "waiting" | "expired" | "error"
  >(initialCheckOnly ? "checking" : "loading");
  const [attempt, setAttempt] = useState(initialCheckOnly ? 1 : 0);
  const [confirming, setConfirming] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const finalized = useRef(false);
  const [paid, setPaid] = useState<{ paidMinor: number; orderNumber: string } | null>(null);

  useEffect(() => {
    let active = true;
    let paymentElement: PaymentElementInstance | undefined;
    let expressElement: PaymentElementInstance | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const verify = async (n = 0) => {
      try {
        const response = await fetch("/api/checkout/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: session.sessionId, token: session.token }),
        });
        const result = await response.json();
        if (!active) return;
        if (response.ok && result.status === "EXPIRED") {
          setPhase("expired");
          return;
        }
        if (response.ok && result.verified === true) {
          if (
            !Number.isSafeInteger(result.paidMinor) ||
            result.paidMinor <= 0 ||
            (session.audMinor > 0 && result.paidMinor !== session.audMinor) ||
            typeof result.orderNumber !== "string" ||
            !/^STR-[A-F0-9]{10}$/.test(result.orderNumber)
          ) {
            setPhase("waiting");
            return;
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
      } catch {
        /* Retry until polling window ends. */
      }
      if (!active) return;
      if (n >= 19) setPhase("waiting");
      else {
        timer = setTimeout(() => {
          void verify(n + 1);
        }, 3000);
      }
    };

    if (attempt > 0) {
      setPhase("checking");
      void verify();
    } else {
      void loadStripe(session.publishableKey)
     .then(async (stripe) => {
       if (!active || !stripe) return;
       const checkoutSdk = stripe.initCheckoutElementsSdk({
            clientSecret: session.clientSecret,
            elementsOptions: {
              appearance: {
                theme: "stripe",
                variables: {
                  colorPrimary: "#14532D",
                  colorBackground: "#FFFFFF",
                  colorText: "#0F172A",
                  colorDanger: "#BE123C",
                  fontFamily:
                    "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                  borderRadius: "8px",
                  spacingUnit: "4px",
                },
                rules: {
                  ".Tab": {
                    border: "1px solid #E2E8F0",
                    borderRadius: "10px",
                    backgroundColor: "#FFFFFF",
                    padding: "14px 16px",
                    boxShadow: "none",
                  },
                  ".Tab:hover": {
                    borderColor: "#CBD5E1",
                  },
                  ".Tab--selected": {
                    border: "1.5px solid #14532D",
                    backgroundColor: "#F0FDF4",
                    color: "#14532D",
                    boxShadow: "none",
                  },
                  ".TabIcon--selected": {
                    fill: "#14532D",
                  },
                  ".TabLabel--selected": {
                    color: "#14532D",
                    fontWeight: "600",
                  },
                  ".Input": {
                    border: "1px solid #E2E8F0",
                    borderRadius: "8px",
                    padding: "11px 12px",
                    boxShadow: "none",
                  },
                  ".Input:focus": {
                    borderColor: "#14532D",
                    boxShadow: "0 0 0 2px #DCFCE7",
                  },
                  ".Label": {
                    fontSize: "13px",
                    fontWeight: "600",
                    color: "#334155",
                    marginBottom: "6px",
                  },
                },
              },
            },
          });

          checkoutSdkRef.current = checkoutSdk as unknown as CustomCheckoutSdk;

          const sdkWithExpress = checkoutSdk as CustomCheckoutSdk & {
            createExpressCheckoutElement?: (
              options?: Record<string, unknown>
            ) => PaymentElementInstance;
          };

          if (sdkWithExpress.createExpressCheckoutElement && expressContainer.current) {
            expressElement = sdkWithExpress.createExpressCheckoutElement({
              buttonHeight: 48,
              buttonTheme: {
                applePay: "black",
                googlePay: "black",
              },
            });

            expressElement.on("ready", (event?: unknown) => {
              const info = event as { availablePaymentMethods?: Record<string, boolean> } | undefined;
              const available = info?.availablePaymentMethods;
              const anyAvailable = Boolean(
                available && Object.values(available).some(Boolean)
              );
              if (active) setHasExpress(anyAvailable);
            });

            expressElement.on("confirm", async () => {
              if (!active || !checkoutSdkRef.current) return;
              setConfirming(true);
              setPaymentError(null);
              try {
                const loadResult = await checkoutSdkRef.current.loadActions();
                if (loadResult.type === "error") {
                  throw new Error(loadResult.error.message || "Unable to confirm payment.");
                }
                const confirmResult = await loadResult.actions.confirm({
                  redirect: "if_required",
                });
                if (confirmResult.type === "error") {
                  setPaymentError(
                    confirmResult.error?.message || "Your payment could not be processed."
                  );
                  setConfirming(false);
                  return;
                }
                setConfirming(false);
                setAttempt(1);
              } catch (err) {
                setPaymentError(
                  err instanceof Error ? err.message : "Payment failed. Please try again."
                );
                setConfirming(false);
              }
            });

            expressElement.mount(expressContainer.current);
          }

          paymentElement = checkoutSdk.createPaymentElement({
            layout: {
              type: "tabs",
              defaultCollapsed: false,
            },
            fields: {
              billingDetails: {
                name: "always",
                email: "never",
              },
            },
            wallets: {
              applePay: "never",
              googlePay: "never",
              link: "never",
            },
          }) as unknown as PaymentElementInstance;

          paymentElement.on("ready", () => {
            if (active) setPhase("ready");
          });

          paymentElement.on("loaderror", () => {
            if (active) setPhase("error");
          });

          if (!container.current) throw new Error("Missing checkout container");
          paymentElement.mount(container.current);
        })
        .catch((err) => {
          console.error("Stripe Custom Checkout Error:", err);
          setPaymentError(err instanceof Error ? err.message : String(err));
          if (active) setPhase("error");
        });
    }

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
      expressElement?.destroy();
      paymentElement?.destroy();
    };
  }, [session, attempt, clearCart, saveOrderNumber, clearBagOnSuccess]);

  useEffect(() => {
    if (phase === "checking" || phase === "verified" || phase === "waiting") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [phase]);

  async function handlePaymentSubmit(e: FormEvent) {
    e.preventDefault();
    if (confirming || !checkoutSdkRef.current) return;
    setConfirming(true);
    setPaymentError(null);

    try {
      const loadResult = await checkoutSdkRef.current.loadActions();
      if (loadResult.type === "error") {
        throw new Error(loadResult.error.message || "Unable to confirm payment.");
      }

      const confirmResult = await loadResult.actions.confirm({
        redirect: "if_required",
      });

      if (confirmResult.type === "error") {
        setPaymentError(confirmResult.error?.message || "Your payment could not be processed.");
        setConfirming(false);
        return;
      }

      setConfirming(false);
      setAttempt(1);
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : "Payment failed. Please try again.");
      setConfirming(false);
    }
  }

  async function cancelAndReturn() {
    if (cancelling) return;
    setCancelling(true);
    setCancelError(null);
    try {
      const response = await fetch("/api/checkout/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
      <div className="mx-auto max-w-[1760px] px-4 sm:px-6 py-8 sm:py-10">
        <CheckoutHeading step="complete" />
        <div
          className="mx-auto max-w-[640px] rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 text-center shadow-sm"
          role="status"
        >
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-[#14532D]">
            <CheckCircle2 className="h-11 w-11" aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-2xl sm:text-3xl font-extrabold tracking-tight text-ozzy-ink">
            Order confirmed!
          </h2>
          <p className="mt-2 text-base text-slate-600">
            Thank you for shopping with Ozzy Buys. We’ve received your payment and are preparing your order for dispatch.
          </p>

          <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 px-5 py-5">
            {paid && (
              <div className="mb-4 border-b border-slate-200/80 pb-4">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Order reference
                </p>
                <p className="mt-1 font-mono text-base font-bold text-ozzy-ink select-all">
                  {paid.orderNumber}
                </p>
              </div>
            )}
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Total paid (AUD)
            </p>
            <p className="mt-1 text-3xl font-extrabold text-[#14532D]">
              {aud(paid ? paid.paidMinor : session.audMinor)}
            </p>
          </div>

          <p className="mt-4 text-sm leading-6 text-slate-500">
            A confirmation receipt has been sent to your email. Save your order reference above to{" "}
            <Link href="/orders" className="font-semibold text-[#14532D] underline">
              track your delivery
            </Link>{" "}
            anytime.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link
              href="/orders"
              className="flex min-h-12 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-ozzy-ink hover:bg-slate-50"
            >
              Track order
            </Link>
            <Link
              href="/products"
              className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#14532D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#166534]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" /> Continue shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1760px] px-4 sm:px-6 py-8 sm:py-10">
      <CheckoutHeading step="payment" />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)]">
        <section className="order-2 lg:order-1 min-w-0 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[#14532D]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-ozzy-ink">Payment details</h2>
            </div>
            {(phase === "ready" || phase === "loading") && (
              <button
                type="button"
                disabled={cancelling || confirming}
                onClick={() => {
                  void cancelAndReturn();
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#14532D] disabled:opacity-50"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {cancelling ? "Returning…" : "Edit details"}
              </button>
            )}
          </div>

          {cancelError && (
            <div
              role="alert"
              className="mb-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {cancelError}
            </div>
          )}

          <div aria-live="polite">
            {phase === "loading" && (
              <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-600">
                <Loader2 className="h-5 w-5 animate-spin text-[#14532D]" aria-hidden="true" />{" "}
                Loading secure payment…
              </div>
            )}
            {phase === "checking" && (
              <div className="py-16 text-center">
                <Loader2
                  className="mx-auto h-8 w-8 animate-spin text-[#14532D]"
                  aria-hidden="true"
                />
                <h3 className="mt-4 font-bold">Confirming your payment…</h3>
                <p className="mt-2 text-sm text-slate-500">Please keep this page open.</p>
              </div>
            )}
            {phase === "waiting" && (
              <div className="py-12 text-center">
                <h3 className="font-bold">Payment confirmation is pending</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Please check the status again. Do not submit another payment.
                </p>
                <button
                  type="button"
                  className="mt-5 rounded-lg bg-[#14532D] px-6 py-3 text-sm font-semibold text-white"
                  onClick={() => setAttempt((n) => n + 1)}
                >
                  Check status
                </button>
              </div>
            )}
            {phase === "expired" && (
              <div className="py-12 text-center">
                <h3 className="font-bold">Checkout expired</h3>
                <p className="mt-2 text-sm text-slate-600">
                  No payment was confirmed. Return to checkout to start again.
                </p>
                <button
                  type="button"
                  className="mt-5 rounded-lg bg-[#14532D] px-6 py-3 text-sm font-semibold text-white"
                  onClick={onBack}
                >
                  Back to details
                </button>
              </div>
            )}
            {phase === "error" && (
              <div className="py-10 text-center">
                <h3 className="font-bold text-rose-800">Unable to load payment form</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Cancel this payment session before returning to checkout.
                </p>
                <button
                  type="button"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold"
                  disabled={cancelling}
                  onClick={() => {
                    void cancelAndReturn();
                  }}
                >
                  <ArrowLeft className="h-4 w-4" />{" "}
                  {cancelling ? "Cancelling…" : "Back to details"}
                </button>
                <button
                  type="button"
                  disabled={cancelling}
                  className="mt-3 block mx-auto text-sm font-semibold text-[#14532D] underline"
                  onClick={() => setAttempt((n) => n + 1)}
                >
                  Check payment status
                </button>
              </div>
            )}
          </div>

          <form onSubmit={handlePaymentSubmit} hidden={phase !== "ready" && phase !== "loading"}>
            <div hidden={!hasExpress} className="mb-5">
              <div ref={expressContainer} />
              <div className="relative my-5 flex items-center">
                <div className="flex-grow border-t border-slate-200" />
                <span className="mx-3 shrink-0 text-xs font-medium uppercase tracking-wide text-slate-400">
                  Or pay with card
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>
            </div>

            <div ref={container} />

            {paymentError && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {paymentError}
              </div>
            )}

            {phase === "ready" && (
              <>
                <button
                  type="submit"
                  disabled={confirming || cancelling}
                  className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-5 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#166534] disabled:opacity-60"
                >
                  {confirming ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Processing…
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" aria-hidden="true" /> Pay {aud(session.audMinor)}
                    </>
                  )}
                </button>
                <p className="mt-3.5 text-center text-xs text-slate-500">
                  Card details handled securely by Stripe
                </p>
              </>
            )}
          </form>
        </section>

        <div className="order-1 lg:order-2 min-w-0">
          <OrderSummary quote={session} session={session} live={true}>
            {session.orderNumber && (
              <p className="mt-3.5 text-xs text-slate-500 break-all">
                Order ref: {session.orderNumber}
              </p>
            )}
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}
