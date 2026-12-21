"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp, Compass, ShieldCheck, Truck } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white text-slate-600">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ozzy-primary text-white">
                <Compass className="h-5 w-5 text-amber-300" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-ozzy-ink">
                Ozzy <span className="text-ozzy-primary">Buys</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-500 max-w-sm">
              Australia&apos;s curated modern online marketplace. Explore 3,200+
              everyday essentials across 14 departments with fast Australia-wide
              delivery and seamless guest checkout.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1">
                <Truck className="h-3.5 w-3.5 text-ozzy-primary" /> AU-Wide Delivery
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-ozzy-primary" /> Stripe Secured
              </span>
            </div>
          </div>

          {/* Departments 1 */}
          <div className="md:col-span-3">
            <h3 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-ozzy-ink">
              Popular Departments
            </h3>
            <ul className="space-y-2.5 text-sm">
              {CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="text-slate-500 hover:text-ozzy-primary transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Departments 2 */}
          <div className="md:col-span-3">
            <h3 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-ozzy-ink">
              More to Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              {CATEGORIES.slice(6, 12).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="text-slate-500 hover:text-ozzy-primary transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Shop & Orders */}
          <div className="md:col-span-2">
            <h3 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-ozzy-ink">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/products?deals=true"
                  className="text-slate-500 hover:text-ozzy-primary transition-colors"
                >
                  Today&apos;s Deals
                </Link>
              </li>
              <li>
                <Link
                  href="/products?bestsellers=true"
                  className="text-slate-500 hover:text-ozzy-primary transition-colors"
                >
                  Popular Picks
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="text-slate-500 hover:text-ozzy-primary transition-colors"
                >
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  className="text-slate-500 hover:text-ozzy-primary transition-colors"
                >
                  Guest Checkout
                </Link>
              </li>
              <li>
                <Link
                  href="/orders"
                  className="text-slate-500 hover:text-ozzy-primary transition-colors"
                >
                  Track Your Order
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} Ozzy Buys Australia · Wishing you a
            Merry Christmas &amp; Happy New Year ✨
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 font-semibold text-slate-600 hover:bg-slate-100 hover:text-ozzy-ink transition-colors"
          >
            <ArrowUp className="h-3.5 w-3.5" /> Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
