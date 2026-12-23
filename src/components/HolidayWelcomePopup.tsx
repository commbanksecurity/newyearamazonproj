"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Gift, Sparkles, X, Zap } from "lucide-react";

const STORAGE_KEY = "ozzy_buys_holiday_popup_seen_v3";

export function HolidayWelcomePopup() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return;
    } catch {
      // Ignore storage restrictions
    }

    const timer = setTimeout(() => {
      setOpen(true);
    }, 450);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePopup();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const closePopup = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore
    }
  };

  const handleCopyCode = () => {
    try {
      navigator.clipboard?.writeText("GIFT30");
    } catch {
      // Ignore clipboard errors
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="holiday-popup-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
    >
      {/* Backdrop */}
      <div
        onClick={closePopup}
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
      />

      {/* Compact Mobile-Safe Modal Card */}
      <div className="holiday-modal-pop relative z-10 w-full max-w-[390px] sm:max-w-[430px] max-h-[88dvh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-white shadow-2xl ring-1 ring-black/10">
        {/* Clean Solid Deep Eucalyptus Header */}
        <div className="relative bg-gradient-to-br from-[#0F5132] to-[#0B3D26] px-5 pt-5 pb-5 text-white">
          <button
            type="button"
            onClick={closePopup}
            aria-label="Close holiday announcement"
            className="absolute right-3.5 top-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-amber-300/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
            <Sparkles className="h-3 w-3 text-amber-300" />
            Christmas &amp; New Year Offer
          </div>

          <h2
            id="holiday-popup-title"
            className="mt-2.5 pr-6 text-xl sm:text-2xl font-extrabold tracking-tight leading-snug text-white"
          >
            Use Code <span className="text-amber-300">GIFT30</span> for a Flat
            30% Off at Checkout
          </h2>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-amber-300/70 bg-white/10 px-3 py-1.5 text-xs font-bold tracking-wider text-amber-200 hover:bg-white/20 transition-colors"
            >
              <span>GIFT30</span>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-300" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-amber-300" />
              )}
              <span className="font-medium tracking-normal text-[11px] text-white/90">
                {copied ? "Copied!" : "Tap to copy"}
              </span>
            </button>
          </div>
        </div>

        {/* Compact Body */}
        <div className="p-4 sm:p-5 space-y-3">
          {/* Feature Row 1 */}
          <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ozzy-primary text-amber-300">
              <Zap className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-ozzy-ink leading-tight">
                Faster 2-Day Holiday Delivery
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs text-slate-600">
                Express 2-day delivery during holidays ·{" "}
                <strong className="text-ozzy-primary">
                  Free over $100 all over Australia
                </strong>
              </p>
            </div>
          </div>

          {/* Feature Row 2 */}
          <div className="flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50/70 p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ozzy-deal text-white">
              <Gift className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-ozzy-ink leading-tight">
                Huge Christmas &amp; New Year Discounts
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs text-slate-600">
                Apply <strong className="text-ozzy-deal">GIFT30</strong> at
                checkout for an extra <strong>flat 30% off</strong> 3,100+
                items.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-1 space-y-2">
            <Link
              href="/products?deals=true"
              onClick={closePopup}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-ozzy-deal py-2.5 px-4 text-sm font-bold text-white shadow-sm hover:bg-rose-800 transition-colors"
            >
              <Gift className="h-4 w-4" />
              Shop Holiday Deals
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={closePopup}
              className="w-full py-1.5 text-center text-xs font-semibold text-slate-500 hover:text-ozzy-ink transition-colors"
            >
              Continue browsing Ozzy Buys
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
