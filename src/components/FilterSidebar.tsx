"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, Star, X } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";

interface FilterSidebarProps {
  basePath: string;
  currentCategory?: string;
  currentSubcategory?: string;
  currentSearch?: string;
  currentBrand?: string;
  currentMinPrice?: string;
  currentMaxPrice?: string;
  currentMinRating?: string;
  currentDeals?: boolean;
  currentBestSellers?: boolean;
  currentSort?: string;
  availableBrands: string[];
}

const PRICE_RANGES = [
  { label: "Under $25", min: "", max: "25" },
  { label: "$25 – $50", min: "25", max: "50" },
  { label: "$50 – $100", min: "50", max: "100" },
  { label: "$100 – $200", min: "100", max: "200" },
  { label: "$200 & Above", min: "200", max: "" },
];

export function FilterSidebar(props: FilterSidebarProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [minInput, setMinInput] = useState(props.currentMinPrice ?? "");
  const [maxInput, setMaxInput] = useState(props.currentMaxPrice ?? "");

  const activeCategoryObj = props.currentCategory
    ? CATEGORIES.find((c) => c.slug === props.currentCategory)
    : null;

  const updateParams = (updates: Record<string, string | null | undefined>) => {
    const sp = new URLSearchParams();
    if (props.currentSearch) sp.set("q", props.currentSearch);
    if (props.currentSubcategory) sp.set("subcategory", props.currentSubcategory);
    if (props.currentBrand) sp.set("brand", props.currentBrand);
    if (props.currentMinPrice) sp.set("minPrice", props.currentMinPrice);
    if (props.currentMaxPrice) sp.set("maxPrice", props.currentMaxPrice);
    if (props.currentMinRating) sp.set("minRating", props.currentMinRating);
    if (props.currentDeals) sp.set("deals", "true");
    if (props.currentBestSellers) sp.set("bestsellers", "true");
    if (props.currentSort && props.currentSort !== "featured") {
      sp.set("sort", props.currentSort);
    }

    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === undefined || v === "") {
        sp.delete(k);
      } else {
        sp.set(k, v);
      }
    }
    sp.delete("page");

    const qs = sp.toString();
    router.push(`${props.basePath}${qs ? `?${qs}` : ""}`);
    setMobileOpen(false);
  };

  const hasActiveFilters = Boolean(
    props.currentSubcategory ||
      props.currentBrand ||
      props.currentMinPrice ||
      props.currentMaxPrice ||
      props.currentMinRating ||
      props.currentDeals ||
      props.currentBestSellers
  );

  const content = (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-ozzy-ink">Refine Results</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setMinInput("");
              setMaxInput("");
              const qs = props.currentSearch
                ? `?q=${encodeURIComponent(props.currentSearch)}`
                : "";
              router.push(`${props.basePath}${qs}`);
              setMobileOpen(false);
            }}
            className="text-xs font-semibold text-ozzy-primary hover:underline"
          >
            Reset all
          </button>
        )}
      </div>

      {/* Special Offers */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Offers &amp; Highlights
        </h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-slate-700 hover:text-ozzy-primary">
            <input
              type="checkbox"
              checked={Boolean(props.currentDeals)}
              onChange={(e) =>
                updateParams({ deals: e.target.checked ? "true" : null })
              }
              className="h-4 w-4 rounded border-slate-300 accent-ozzy-primary"
            />
            <span>Today&apos;s Deals</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-slate-700 hover:text-ozzy-primary">
            <input
              type="checkbox"
              checked={Boolean(props.currentBestSellers)}
              onChange={(e) =>
                updateParams({ bestsellers: e.target.checked ? "true" : null })
              }
              className="h-4 w-4 rounded border-slate-300 accent-ozzy-primary"
            />
            <span>Popular Picks</span>
          </label>
        </div>
      </div>

      {/* Department / Subcategories */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {activeCategoryObj ? activeCategoryObj.name : "Departments"}
        </h3>
        {activeCategoryObj ? (
          <ul className="space-y-1 text-xs">
            <li>
              <button
                type="button"
                onClick={() => updateParams({ subcategory: null })}
                className={`w-full rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                  !props.currentSubcategory
                    ? "bg-emerald-50 font-bold text-ozzy-primary"
                    : "text-slate-600 hover:bg-slate-50 hover:text-ozzy-ink"
                }`}
              >
                All {activeCategoryObj.name}
              </button>
            </li>
            {activeCategoryObj.subcategories.map((sub) => (
              <li key={sub}>
                <button
                  type="button"
                  onClick={() => updateParams({ subcategory: sub })}
                  className={`w-full rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                    props.currentSubcategory === sub
                      ? "bg-emerald-50 font-bold text-ozzy-primary"
                      : "text-slate-600 hover:bg-slate-50 hover:text-ozzy-ink"
                  }`}
                >
                  {sub}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="space-y-1 text-xs">
            {CATEGORIES.map((cat) => (
              <li key={cat.slug}>
                <button
                  type="button"
                  onClick={() => {
                    const qs = props.currentSearch
                      ? `?q=${encodeURIComponent(props.currentSearch)}`
                      : "";
                    router.push(`/categories/${cat.slug}${qs}`);
                    setMobileOpen(false);
                  }}
                  className="w-full rounded-lg px-2.5 py-1.5 text-left text-slate-600 hover:bg-slate-50 hover:text-ozzy-primary transition-colors"
                >
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Customer Rating */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Customer Rating
        </h3>
        <div className="space-y-1.5">
          {[4.5, 4, 3.5].map((ratingVal) => {
            const active = props.currentMinRating === String(ratingVal);
            return (
              <button
                key={ratingVal}
                type="button"
                onClick={() =>
                  updateParams({
                    minRating: active ? null : String(ratingVal),
                  })
                }
                className={`flex w-full items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                  active
                    ? "bg-emerald-50 font-bold text-ozzy-primary"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-3.5 w-3.5 ${
                        s <= Math.floor(ratingVal)
                          ? "fill-amber-400 text-amber-400"
                          : "fill-slate-200 text-slate-200"
                      }`}
                    />
                  ))}
                </span>
                <span>{ratingVal}+ Stars</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Filter */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Price Range
        </h3>
        <ul className="space-y-1 text-xs">
          {PRICE_RANGES.map((range) => {
            const active =
              (props.currentMinPrice ?? "") === range.min &&
              (props.currentMaxPrice ?? "") === range.max;
            return (
              <li key={range.label}>
                <button
                  type="button"
                  onClick={() => {
                    setMinInput(range.min);
                    setMaxInput(range.max);
                    updateParams({
                      minPrice: range.min || null,
                      maxPrice: range.max || null,
                    });
                  }}
                  className={`w-full rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                    active
                      ? "bg-emerald-50 font-bold text-ozzy-primary"
                      : "text-slate-600 hover:bg-slate-50 hover:text-ozzy-ink"
                  }`}
                >
                  {range.label}
                </button>
              </li>
            );
          })}
        </ul>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParams({
              minPrice: minInput || null,
              maxPrice: maxInput || null,
            });
          }}
          className="mt-3 flex items-center gap-1.5"
        >
          <input
            type="number"
            min={0}
            placeholder="$Min"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            className="w-16 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs focus:border-ozzy-primary focus:bg-white focus:outline-none"
          />
          <span className="text-slate-400">–</span>
          <input
            type="number"
            min={0}
            placeholder="$Max"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            className="w-16 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs focus:border-ozzy-primary focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-ozzy-primary px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-ozzy-primary-hover"
          >
            Apply
          </button>
        </form>
      </div>

      {/* Featured Brands */}
      {props.availableBrands.length > 0 && (
        <div className="border-t border-slate-100 pt-4">
          <h3 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Featured Brands
          </h3>
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {props.availableBrands.map((brand) => {
              const active = props.currentBrand === brand;
              return (
                <label
                  key={brand}
                  className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-slate-600 hover:text-ozzy-primary"
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() =>
                      updateParams({ brand: active ? null : brand })
                    }
                    className="h-4 w-4 rounded border-slate-300 accent-ozzy-primary"
                  />
                  <span className="truncate">{brand}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="lg:hidden mb-3">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-ozzy-ink shadow-xs hover:bg-slate-50"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-ozzy-primary" />
          Refine Filters {hasActiveFilters ? "· Active" : ""}
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-[300px] max-w-[86vw] overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-bold text-ozzy-ink">Filter Catalogue</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-full p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {content}
          </div>
        </div>
      )}

      <aside className="hidden lg:block w-[250px] shrink-0 rounded-2xl border border-slate-200/80 bg-white p-5 self-start sticky top-[132px] shadow-xs">
        {content}
      </aside>
    </>
  );
}
