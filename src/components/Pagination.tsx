"use client";

import React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  basePath: string;
  currentPage: number;
  totalPages: number;
  searchParams: Record<string, string | undefined>;
}

export function Pagination({
  basePath,
  currentPage,
  totalPages,
  searchParams,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const buildHref = (page: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      if (v && k !== "page") sp.set(k, v);
    }
    if (page > 1) sp.set("page", String(page));
    const qs = sp.toString();
    return `${basePath}${qs ? `?${qs}` : ""}`;
  };

  const pages: (number | "ellipsis")[] = [];
  const windowSize = 2;

  pages.push(1);
  if (currentPage - windowSize > 2) pages.push("ellipsis");

  for (
    let p = Math.max(2, currentPage - windowSize);
    p <= Math.min(totalPages - 1, currentPage + windowSize);
    p++
  ) {
    pages.push(p);
  }

  if (currentPage + windowSize < totalPages - 1) pages.push("ellipsis");
  if (totalPages > 1) pages.push(totalPages);

  return (
    <nav
      aria-label="Catalogue pagination"
      className="mt-10 flex items-center justify-center"
    >
      <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1.5 shadow-xs">
        {currentPage > 1 ? (
          <Link
            href={buildHref(currentPage - 1)}
            className="flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </Link>
        ) : (
          <span className="flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs text-slate-300 cursor-not-allowed">
            <ChevronLeft className="h-4 w-4" /> Previous
          </span>
        )}

        <div className="hidden sm:flex items-center gap-1">
          {pages.map((item, idx) =>
            item === "ellipsis" ? (
              <span
                key={`e-${idx}`}
                className="px-2 py-1 text-xs text-slate-400"
              >
                …
              </span>
            ) : (
              <Link
                key={item}
                href={buildHref(item)}
                aria-current={item === currentPage ? "page" : undefined}
                className={`min-w-[34px] text-center rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  item === currentPage
                    ? "bg-ozzy-primary text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {item}
              </Link>
            )
          )}
        </div>

        <span className="sm:hidden px-3 py-1 text-xs font-semibold text-slate-700">
          Page {currentPage} / {totalPages}
        </span>

        {currentPage < totalPages ? (
          <Link
            href={buildHref(currentPage + 1)}
            className="flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            Next <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span className="flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs text-slate-300 cursor-not-allowed">
            Next <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </nav>
  );
}
