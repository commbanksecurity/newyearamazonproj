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
  { label: "$25 to $50", min: "25", max: "50" },
  { label: "$50 to $100", min: "50", max: "100" },
  { label: "$100 to $200", min: "100", max: "200" },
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
    <div className="space-y-5 text-sm">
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
          className="w-full rounded border border-slate-300 bg-slate-50 py-1.5 text-xs font-semibold text-amazon-teal hover:bg-slate-100"
        >
          Clear All Filters
        </button>
      )}

      {/* Deals & Best Sellers */}
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-800">
          Deals &amp; Discounts
        </h3>
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 hover:text-amazon-teal-hover">
            <input
              type="checkbox"
              checked={Boolean(props.currentDeals)}
              onChange={(e) =>
                updateParams({ deals: e.target.checked ? "true" : null })
              }
              className="rounded border-slate-300 text-amazon-orange focus:ring-amazon-orange"
            />
            <span>Today&apos;s Deals</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 hover:text-amazon-teal-hover">
            <input
              type="checkbox"
              checked={Boolean(props.currentBestSellers)}
              onChange={(e) =>
                updateParams({ bestsellers: e.target.checked ? "true" : null })
              }
              className="rounded border-slate-300 text-amazon-orange focus:ring-amazon-orange"
            />
            <span>Best Sellers</span>
          </label>
        </div>
      </div>

      {/* Department / Subcategories */}
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-800">
          {activeCategoryObj ? activeCategoryObj.name : "Department"}
        </h3>
        {activeCategoryObj ? (
          <ul className="space-y-1 text-xs">
            <li>
              <button
                type="button"
                onClick={() => updateParams({ subcategory: null })}
                className={`text-left hover:text-amazon-teal-hover ${
                  !props.currentSubcategory
                    ? "font-bold text-slate-900"
                    : "text-slate-700"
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
                  className={`text-left hover:text-amazon-teal-hover ${
                    props.currentSubcategory === sub
                      ? "font-bold text-amazon-teal-hover"
                      : "text-slate-700"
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
                  className="text-left text-slate-700 hover:text-amazon-teal-hover"
                >
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Customer Review Rating */}
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-800">
          Customer Review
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
                className={`flex items-center gap-1 text-xs ${
                  active
                    ? "font-bold text-amazon-teal-hover"
                    : "text-slate-700 hover:text-amazon-teal-hover"
                }`}
              >
                <span className="flex items-center">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-3.5 w-3.5 ${
                        s <= Math.floor(ratingVal)
                          ? "fill-[#FFA41C] text-[#FFA41C]"
                          : "fill-slate-200 text-slate-300"
                      }`}
                    />
                  ))}
                </span>
                <span>{ratingVal} &amp; Up</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Filter */}
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-800">
          Price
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
                  className={`text-left hover:text-amazon-teal-hover ${
                    active ? "font-bold text-amazon-teal-hover" : "text-slate-700"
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
          className="mt-2.5 flex items-center gap-1.5"
        >
          <input
            type="number"
            min={0}
            placeholder="$Min"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            className="w-16 rounded border border-slate-300 px-2 py-1 text-xs focus:border-amazon-orange focus:outline-none"
          />
          <span className="text-slate-400">–</span>
          <input
            type="number"
            min={0}
            placeholder="$Max"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            className="w-16 rounded border border-slate-300 px-2 py-1 text-xs focus:border-amazon-orange focus:outline-none"
          />
          <button
            type="submit"
            className="rounded border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-200"
          >
            Go
          </button>
        </form>
      </div>

      {/* Brands */}
      {props.availableBrands.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-800">
            Featured Brands
          </h3>
          <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
            {props.availableBrands.map((brand) => {
              const active = props.currentBrand === brand;
              return (
                <label
                  key={brand}
                  className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 hover:text-amazon-teal-hover"
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() =>
                      updateParams({ brand: active ? null : brand })
                    }
                    className="rounded border-slate-300 text-amazon-orange focus:ring-amazon-orange"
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
      {/* Mobile Filter Trigger */}
      <div className="lg:hidden mb-3">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters {hasActiveFilters ? "(Active)" : ""}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-[290px] max-w-[85vw] overflow-y-auto bg-white p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <span className="font-bold text-slate-900">Filter Results</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded p-1 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {content}
          </div>
        </div>
      )}

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-[235px] shrink-0 rounded-md border border-slate-200 bg-white p-4 self-start sticky top-[106px]">
        {content}
      </aside>
    </>
  );
}
