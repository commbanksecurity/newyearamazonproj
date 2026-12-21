"use client";

import React from "react";
import { useRouter } from "next/navigation";

interface SortSelectProps {
  basePath: string;
  currentSort: string;
  searchParams: Record<string, string | undefined>;
}

export function SortSelect({
  basePath,
  currentSort,
  searchParams,
}: SortSelectProps) {
  const router = useRouter();

  const handleChange = (nextSort: string) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      if (v && k !== "sort" && k !== "page") sp.set(k, v);
    }
    if (nextSort !== "featured") sp.set("sort", nextSort);
    const qs = sp.toString();
    router.push(`${basePath}${qs ? `?${qs}` : ""}`);
  };

  return (
    <div className="flex items-center gap-2 text-xs">
      <label htmlFor="sort-select" className="text-slate-600 font-medium">
        Sort by:
      </label>
      <select
        id="sort-select"
        value={currentSort}
        onChange={(e) => handleChange(e.target.value)}
        className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 shadow-sm focus:border-amazon-orange focus:outline-none cursor-pointer"
      >
        <option value="featured">Featured</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
        <option value="rating">Avg. Customer Review</option>
        <option value="reviews">Most Reviewed</option>
        <option value="discount">Biggest Discount</option>
      </select>
    </div>
  );
}
