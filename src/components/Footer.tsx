"use client";

import React from "react";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";

export function Footer() {
  return (
    <footer className="mt-12 text-slate-200">
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="w-full bg-[#37475A] py-3 text-center text-xs font-semibold text-white hover:bg-[#485769] transition-colors"
      >
        Back to top
      </button>

      <div className="bg-amazon-navy-light py-10 px-4">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-8 sm:grid-cols-4 text-sm">
          <div>
            <h3 className="mb-3 font-bold text-white">Popular Departments</h3>
            <ul className="space-y-2 text-xs text-slate-300">
              {CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="hover:underline"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-bold text-white">More Categories</h3>
            <ul className="space-y-2 text-xs text-slate-300">
              {CATEGORIES.slice(6, 12).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="hover:underline"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-bold text-white">Deals &amp; Shopping</h3>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link href="/products?deals=true" className="hover:underline">
                  Today&apos;s Deals
                </Link>
              </li>
              <li>
                <Link
                  href="/products?bestsellers=true"
                  className="hover:underline"
                >
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:underline">
                  All 3,200+ Products
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:underline">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:underline">
                  Guest Checkout
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-bold text-white">Orders &amp; Support</h3>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link href="/orders" className="hover:underline">
                  Track Your Order
                </Link>
              </li>
              <li>
                <span className="text-slate-400">
                  Secure Stripe Payments
                </span>
              </li>
              <li>
                <span className="text-slate-400">
                  Powered by Next.js &amp; Supabase
                </span>
              </li>
              <li>
                <span className="text-slate-400">
                  FREE Shipping on Orders $35+
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-700 bg-amazon-navy py-6 px-4 text-center">
        <Link
          href="/"
          className="inline-block text-lg font-extrabold tracking-tight text-white"
        >
          my<span className="text-amazon-orange">amazon</span>
        </Link>
        <p className="mt-2 text-xs text-slate-400">
          Lightweight Amazon-Style Storefront · Next.js + Supabase + Stripe
        </p>
      </div>
    </footer>
  );
}
