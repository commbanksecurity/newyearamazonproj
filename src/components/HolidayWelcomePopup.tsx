"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Gift,
  PartyPopper,
  Snowflake,
  Sparkles,
  Truck,
  X,
  Zap,
} from "lucide-react";

const STORAGE_KEY = "ozzy_buys_holiday_popup_seen_v1";

export function HolidayWelcomePopup() {
  const [open, setOpen] = useState(false);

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

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="holiday-popup-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        onClick={closePopup}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm animate-fade-in"
      />

      {/* Modal Card */}
      <div className="holiday-modal-pop relative z-10 w-full max-w-[540px] overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/10">
        {/* Top Festive Banner */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#0F5132] via-[#14532D] to-[#9F1239] px-6 pt-7 pb-6 text-white">
          {/* Decorative Ambient Orbs & Sparkles */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-amber-300/20 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-10 bottom-0 h-32 w-32 rounded-full bg-rose-400/20 blur-2xl"
          />
          <Snowflake
            aria-hidden="true"
            className="pointer-events-none absolute right-14 top-6 h-5 w-5 text-white/25"
          />
          <Sparkles
            aria-hidden="true"
            className="pointer-events-none absolute left-8 bottom-4 h-4 w-4 text-amber-300/40"
          />

          {/* Close Button */}
          <button
            type="button"
            onClick={closePopup}
            aria-label="Close holiday announcement"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Top Pill */}
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-amber-300/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200 backdrop-blur-xs">
            <PartyPopper className="h-3.5 w-3.5 text-amber-300" />
            Christmas &amp; New Year Event · Ozzy Buys AU
          </div>

          <h2
            id="holiday-popup-title"
            className="mt-3.5 text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-white"
          >
            Huge Holiday Discounts &amp;{" "}
            <span className="text-amber-300">2-Day Express Delivery!</span>
          </h2>

          <p className="mt-2 text-xs sm:text-sm text-emerald-100/95 leading-relaxed">
            Celebrate Christmas and welcome the New Year with unbeatable savings
            and faster festive shipping across Australia.
          </p>
        </div>

        {/* Body Highlight Cards */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* Highlight 1: 2-Day Express Holiday Delivery */}
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-4">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ozzy-primary text-amber-300 shadow-xs">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-ozzy-primary">
                    Faster Holiday Shipping
                  </p>
                  <p className="text-sm font-extrabold text-ozzy-ink leading-tight">
                    2-Day Delivery Time
                  </p>
                </div>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                Priority holiday dispatch gets your Christmas &amp; New Year
                orders delivered in just <strong>2 days</strong> — plus{" "}
                <strong>Free Delivery over $100 all over Australia</strong>.
              </p>
            </div>

            {/* Highlight 2: Huge Christmas & New Year Discounts */}
            <div className="rounded-2xl border border-rose-200/80 bg-rose-50/70 p-4">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ozzy-deal text-white shadow-xs">
                  <Gift className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-ozzy-deal">
                    Christmas &amp; New Year Sale
                  </p>
                  <p className="text-sm font-extrabold text-ozzy-ink leading-tight">
                    Up to 50% Off Storewide
                  </p>
                </div>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                Massive festive markdowns across <strong>3,200+ products</strong>{" "}
                in tech, home, beauty &amp; gifts — applied automatically!
              </p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Link
              href="/products?deals=true"
              onClick={closePopup}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9F1239] py-3 px-5 text-sm font-bold text-white shadow-md hover:opacity-95 transition-opacity"
            >
              <Gift className="h-4 w-4" />
              Shop Holiday Deals
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={closePopup}
              className="rounded-xl border border-slate-200 bg-slate-50 py-3 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Browse Store
            </button>
          </div>

          {/* Bottom Trust Strip */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Truck className="h-3.5 w-3.5 text-ozzy-primary" /> Free Delivery
              over $100 all over Australia
            </span>
            <span>·</span>
            <span>Express Guest Checkout</span>
            <span>·</span>
            <span>30-Day Holiday Returns</span>
          </div>
        </div>
      </div>
    </div>
  );
}
