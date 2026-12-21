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
      <label htmlFor="sort-select" className="text-slate-500 font-medium">
        Sort by:
      </label>
      <select
        id="sort-select"
        value={currentSort}
        onChange={(e) => handleChange(e.target.value)}
        className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-ozzy-ink focus:border-ozzy-primary focus:bg-white focus:outline-none cursor-pointer"
      >
        <option value="featured">Featured</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
        <option value="rating">Highest Rated</option>
        <option value="reviews">Most Reviewed</option>
        <option value="discount">Biggest Savings</option>
      </select>
    </div>
  );
}
