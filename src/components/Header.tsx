"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  MapPin,
  Menu,
  PackageCheck,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { useCart } from "@/context/CartContext";

export function Header() {
  const router = useRouter();
  const { itemCount, isHydrated } = useCart();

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
      <header className="sticky top-0 z-40 shadow-md">
        {/* Primary Top Bar */}
        <div className="bg-amazon-navy text-white">
          <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-2 px-3 py-2 sm:flex-nowrap sm:gap-4">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-1 rounded px-2 py-1 border border-transparent hover:border-white/80 shrink-0"
            >
              <div className="flex flex-col leading-none">
                <span className="text-xl font-extrabold tracking-tight text-white">
                  my<span className="text-amazon-orange">amazon</span>
                </span>
                <span className="h-[3px] w-16 rounded-full bg-amazon-orange mt-0.5" />
              </div>
            </Link>

            {/* Deliver To */}
            <Link
              href="/checkout"
              className="hidden lg:flex items-center gap-1 rounded px-2 py-1 border border-transparent hover:border-white/80 shrink-0"
            >
              <MapPin className="h-4 w-4 text-slate-300 mt-1" />
              <div className="leading-tight">
                <p className="text-[11px] text-slate-300">Deliver to</p>
                <p className="text-xs font-bold text-white">Worldwide</p>
              </div>
            </Link>

            {/* Search Bar */}
            <form
              onSubmit={handleSearch}
              className="order-3 flex w-full flex-1 overflow-hidden rounded-md bg-white focus-within:ring-2 focus-within:ring-amazon-orange sm:order-none"
            >
              <select
                aria-label="Search department"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="hidden md:block max-w-[150px] border-r border-slate-300 bg-slate-100 px-2.5 text-xs text-slate-700 focus:outline-none hover:bg-slate-200 cursor-pointer"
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
                placeholder="Search 3,200+ Amazon-style products, brands, and deals..."
                className="w-full px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />

              <button
                type="submit"
                aria-label="Search products"
                className="flex items-center justify-center bg-amazon-orange px-4 text-slate-900 transition-colors hover:bg-amazon-orange-hover"
              >
                <Search className="h-5 w-5" />
              </button>
            </form>

            {/* Right Actions */}
            <div className="ml-auto flex items-center gap-1 sm:gap-2 shrink-0">
              <Link
                href="/orders"
                className="flex items-center gap-1.5 rounded px-2 py-1 border border-transparent hover:border-white/80"
              >
                <PackageCheck className="h-5 w-5 text-amazon-orange sm:hidden" />
                <div className="hidden sm:block leading-tight">
                  <p className="text-[11px] text-slate-300">Guest Lookup</p>
                  <p className="text-xs font-bold text-white">&amp; Orders</p>
                </div>
              </Link>

              <Link
                href="/cart"
                className="relative flex items-center gap-1.5 rounded px-2.5 py-1.5 border border-transparent hover:border-white/80"
                aria-label="Shopping cart"
              >
                <div className="relative">
                  <ShoppingCart className="h-6 w-6 text-white" />
                  <span className="absolute -right-2 -top-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amazon-orange px-1 text-[11px] font-extrabold text-slate-900">
                    {isHydrated ? itemCount : 0}
                  </span>
                </div>
                <span className="hidden sm:inline text-sm font-bold text-white mt-2">
                  Cart
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Sub-Navigation Bar */}
        <nav
          aria-label="Department navigation"
          className="bg-amazon-navy-light text-white"
        >
          <div className="no-scrollbar mx-auto flex max-w-[1500px] items-center gap-1 overflow-x-auto px-3 py-1.5 text-xs sm:text-[13px] whitespace-nowrap">
            <button
              type="button"
              onClick={() => {
                setActiveDeptSlug(null);
                setDrawerOpen(true);
              }}
              className="flex items-center gap-1 rounded px-2 py-1 font-bold hover:border-white border border-transparent"
            >
              <Menu className="h-4 w-4" /> All
            </button>

            <Link
              href="/products?deals=true"
              className="rounded px-2.5 py-1 font-medium text-amazon-orange hover:border-white border border-transparent"
            >
              Today&apos;s Deals
            </Link>

            <Link
              href="/products?bestsellers=true"
              className="rounded px-2.5 py-1 font-medium hover:border-white border border-transparent"
            >
              Best Sellers
            </Link>

            {CATEGORIES.slice(0, 9).map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="rounded px-2.5 py-1 font-medium text-slate-100 hover:border-white border border-transparent"
              >
                {cat.name}
              </Link>
            ))}

            <Link
              href="/products"
              className="rounded px-2.5 py-1 font-medium text-slate-200 hover:border-white border border-transparent"
            >
              All 3,200+ Products
            </Link>
          </div>
        </nav>
      </header>

      {/* Slide-Out Category Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-[320px] max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-amazon-navy-light px-5 py-3.5 text-white">
              <span className="text-base font-bold">
                {activeDept ? activeDept.name : "Shop By Department"}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close category menu"
                className="rounded p-1 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3">
              {!activeDept ? (
                <>
                  <div className="px-5 pb-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Highlights
                    </p>
                  </div>
                  <Link
                    href="/products?deals=true"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-between px-5 py-2.5 text-sm font-semibold text-amazon-deal hover:bg-slate-100"
                  >
                    <span>Today&apos;s Deals</span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </Link>
                  <Link
                    href="/products?bestsellers=true"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-between px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                  >
                    <span>Best Sellers</span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </Link>
                  <Link
                    href="/products"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-between px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                  >
                    <span>Browse All 3,200+ Products</span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </Link>

                  <hr className="my-3 border-slate-200" />

                  <div className="px-5 pb-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      All 14 Departments
                    </p>
                  </div>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => setActiveDeptSlug(cat.slug)}
                      className="flex w-full items-center justify-between px-5 py-2.5 text-left text-sm text-slate-800 hover:bg-slate-100"
                    >
                      <span>{cat.name}</span>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveDeptSlug(null)}
                    className="mb-2 flex w-full items-center gap-2 border-b border-slate-200 px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-slate-600 hover:bg-slate-100"
                  >
                    ← Main Menu
                  </button>

                  <Link
                    href={`/categories/${activeDept.slug}`}
                    onClick={() => setDrawerOpen(false)}
                    className="block px-5 py-2.5 text-sm font-bold text-amazon-teal hover:bg-slate-100"
                  >
                    See all {activeDept.name}
                  </Link>

                  {activeDept.subcategories.map((sub) => (
                    <Link
                      key={sub}
                      href={`/categories/${activeDept.slug}?subcategory=${encodeURIComponent(
                        sub
                      )}`}
                      onClick={() => setDrawerOpen(false)}
                      className="block px-5 py-2.5 text-sm text-slate-700 hover:bg-slate-100"
                    >
                      {sub}
                    </Link>
                  ))}
                </>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
