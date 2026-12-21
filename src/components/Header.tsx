"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Compass,
  Gift,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { useCart } from "@/context/CartContext";

export function Header() {
  const router = useRouter();
  const { itemCount, subtotal, isHydrated } = useCart();

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeDeptSlug, setActiveDeptSlug] = useState<string | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());

    if (selectedCategory !== "all") {
      router.push(
        `/categories/${selectedCategory}${
          params.toString() ? `?${params.toString()}` : ""
        }`
      );
    } else {
      router.push(
        `/products${params.toString() ? `?${params.toString()}` : ""}`
      );
    }
  };

  const activeDept = activeDeptSlug
    ? CATEGORIES.find((c) => c.slug === activeDeptSlug) ?? null
    : null;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        {/* Festive Christmas & New Year Announcement Strip */}
        <div className="bg-gradient-to-r from-[#0F5132] via-[#14532D] to-[#9F1239] text-white">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-1.5 text-[11px] sm:text-xs font-medium">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
              Christmas &amp; New Year Sale — Up to 50% Off · 2-Day Holiday Delivery · Free Delivery over $100 all over Australia
            </span>
            <span className="hidden md:inline text-amber-100/95">
              Festive Gift Dispatch · Express Guest Checkout · Australia &amp; Worldwide
            </span>
          </div>
        </div>

        {/* Main White Header */}
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap sm:gap-5">
          {/* Ozzy Buys Brand Wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ozzy-primary text-white shadow-sm group-hover:bg-ozzy-primary-hover transition-colors">
              <Compass className="h-5 w-5 text-amber-300" />
            </div>
            <div className="flex flex-col leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-extrabold tracking-tight text-ozzy-ink">
                  Ozzy <span className="text-ozzy-primary">Buys</span>
                </span>
                <span className="rounded-md bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-ozzy-primary">
                  AU
                </span>
              </div>
              <span className="mt-0.5 text-[10px] font-medium tracking-wide text-slate-400">
                AUSTRALIAN MARKETPLACE
              </span>
            </div>
          </Link>

          {/* Elegant Pill Search Bar */}
          <form
            onSubmit={handleSearch}
            className="order-3 flex w-full flex-1 items-center overflow-hidden rounded-full border border-slate-200 bg-slate-50/90 transition-all focus-within:border-ozzy-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10 sm:order-none"
          >
            <select
              aria-label="Filter search by department"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="hidden md:block max-w-[165px] border-r border-slate-200 bg-transparent pl-4 pr-2.5 py-2.5 text-xs font-medium text-slate-600 focus:outline-none cursor-pointer hover:text-ozzy-ink"
            >
              <option value="all">All Departments</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 3,200+ products, top brands & daily deals..."
              className="w-full bg-transparent px-4 py-2.5 text-sm text-ozzy-ink placeholder:text-slate-400 focus:outline-none"
            />

            <button
              type="submit"
              aria-label="Search Ozzy Buys"
              className="mr-1 flex items-center gap-1.5 rounded-full bg-ozzy-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-ozzy-primary-hover shrink-0"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>

          {/* Right Utility Actions */}
          <div className="ml-auto flex items-center gap-2 shrink-0">
            <Link
              href="/orders"
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <Package className="h-4 w-4 text-ozzy-primary" />
              <span className="hidden sm:inline">Track Orders</span>
            </Link>

            <Link
              href="/cart"
              aria-label="Shopping bag"
              className="flex items-center gap-2 rounded-full bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 transition-colors"
            >
              <ShoppingBag className="h-4 w-4 text-amber-300" />
              <span>
                Bag
                <span className="ml-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-ozzy-primary px-1.5 text-[11px] font-bold text-white">
                  {isHydrated ? itemCount : 0}
                </span>
              </span>
              {isHydrated && subtotal > 0 && (
                <span className="hidden lg:inline border-l border-slate-700 pl-2 text-slate-200">
                  ${subtotal.toFixed(2)}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Clean Light Department Strip */}
        <nav
          aria-label="Department navigation"
          className="border-t border-slate-100 bg-white"
        >
          <div className="no-scrollbar mx-auto flex max-w-[1440px] items-center gap-1.5 overflow-x-auto px-4 py-2 text-xs whitespace-nowrap">
            <button
              type="button"
              onClick={() => {
                setActiveDeptSlug(null);
                setDrawerOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-ozzy-ink hover:border-ozzy-primary/40 hover:bg-emerald-50/50 transition-colors"
            >
              <Menu className="h-3.5 w-3.5 text-ozzy-primary" />
              Departments
            </button>

            <Link
              href="/products?deals=true"
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 border border-rose-200/70 px-3 py-1.5 font-semibold text-ozzy-deal hover:bg-rose-100 transition-colors"
            >
              <Gift className="h-3.5 w-3.5" />
              Holiday Deals
            </Link>

            <Link
              href="/products?bestsellers=true"
              className="rounded-lg px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100 hover:text-ozzy-ink transition-colors"
            >
              Popular Picks
            </Link>

            <span className="mx-1 h-4 w-px bg-slate-200 shrink-0" />

            {CATEGORIES.slice(0, 8).map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="rounded-lg px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-100 hover:text-ozzy-primary transition-colors"
              >
                {cat.name}
              </Link>
            ))}

            <Link
              href="/products"
              className="ml-auto rounded-lg px-2.5 py-1.5 font-semibold text-ozzy-primary hover:bg-emerald-50 transition-colors"
            >
              Full Catalogue →
            </Link>
          </div>
        </nav>
      </header>

      {/* Elegant Slide-Out Departments Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-[340px] max-w-[86vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-ozzy-primary">
                  Ozzy Buys
                </p>
                <h2 className="text-base font-bold text-ozzy-ink">
                  {activeDept ? activeDept.name : "Browse Departments"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close department drawer"
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-ozzy-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {!activeDept ? (
                <>
                  <div className="mb-2 space-y-1">
                    <Link
                      href="/products?deals=true"
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-ozzy-deal hover:bg-rose-100"
                    >
                      <span>Today&apos;s Deals</span>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/products?bestsellers=true"
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <span>Popular Picks</span>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </Link>
                    <Link
                      href="/products"
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <span>View All 3,200+ Products</span>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </Link>
                  </div>

                  <p className="mt-4 mb-2 px-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    All 14 Departments
                  </p>
                  <div className="space-y-0.5">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => setActiveDeptSlug(cat.slug)}
                        className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-ozzy-primary"
                      >
                        <span>{cat.name}</span>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveDeptSlug(null)}
                    className="mb-3 flex w-full items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    ← All Departments
                  </button>

                  <Link
                    href={`/categories/${activeDept.slug}`}
                    onClick={() => setDrawerOpen(false)}
                    className="mb-1 block rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-bold text-ozzy-primary hover:bg-emerald-100"
                  >
                    Shop all {activeDept.name}
                  </Link>

                  <div className="space-y-0.5">
                    {activeDept.subcategories.map((sub) => (
                      <Link
                        key={sub}
                        href={`/categories/${activeDept.slug}?subcategory=${encodeURIComponent(
                          sub
                        )}`}
                        onClick={() => setDrawerOpen(false)}
                        className="block rounded-xl px-3.5 py-2.5 text-sm text-slate-700 hover:bg-slate-100 hover:text-ozzy-primary"
                      >
                        {sub}
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
