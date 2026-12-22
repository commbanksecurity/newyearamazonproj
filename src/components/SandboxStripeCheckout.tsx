"use client";

import { useEffect, useRef, useState } from "react";

export interface SandboxSession {
  clientSecret: string;
  publishableKey: string;
  sessionId: string;
  token: string;
  usdMinor: number;
  audMinor: number;
  rate: number;
  date: string;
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
        else reject(new Error("Stripe unavailable"));
      };
      script.onerror = () => reject(new Error("Stripe unavailable"));
      document.head.appendChild(script);
    }).catch((err) => { loadingStripe = undefined; throw err; });
  }
  return loadingStripe;
}

export function SandboxStripeCheckout({ session }: { session: SandboxSession }) {
  const container = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "checking" | "verified" | "waiting" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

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
        if (response.ok && result.verified === true) {
          setPhase("verified");
          return;
        }
      } catch { /* Until the polling window ends, retry. */ }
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
  }, [session, attempt]);

  return (
    <div className="mx-auto max-w-[960px] px-4 py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold text-ozzy-ink">Sandbox payment</h1>
        <p className="mt-2 text-sm text-slate-600">Use test card details and a sample email only. No goods will be supplied.</p>
        <div className="my-4 rounded-xl bg-slate-50 p-4">
          <p className="text-sm text-slate-600">USD {(session.usdMinor / 100).toFixed(2)} · reference rate {session.rate} AUD per USD ({session.date})</p>
          <p className="mt-1 text-xl font-extrabold text-ozzy-ink">Pay AUD {(session.audMinor / 100).toFixed(2)}</p>
        </div>
        {phase === "loading" && <p>Loading secure payment form…</p>}
        <div ref={container} hidden={phase !== "ready" && phase !== "loading"} />
        {phase === "checking" && <p>Checking payment and webhook confirmation…</p>}
        {phase === "verified" && <p className="font-semibold text-emerald-800">Sandbox payment and webhook verified. No real order was created.</p>}
        {phase === "waiting" && <div><p>Webhook confirmation is still pending.</p><button className="mt-3 rounded-xl bg-ozzy-primary px-5 py-2 text-white" onClick={() => setAttempt((n) => n + 1)}>Check again</button></div>}
        {phase === "error" && <p className="text-rose-800">Could not load Stripe. Return to checkout and retry.</p>}
      </div>
    </div>
  );
}
