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
      aria-label="Pagination"
      className="mt-8 flex items-center justify-center"
    >
      <div className="inline-flex items-center overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm">
        {currentPage > 1 ? (
          <Link
            href={buildHref(currentPage - 1)}
            className="flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 border-r border-slate-200"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </Link>
        ) : (
          <span className="flex items-center gap-1 px-3.5 py-2 text-sm text-slate-400 border-r border-slate-200 cursor-not-allowed">
            <ChevronLeft className="h-4 w-4" /> Previous
          </span>
        )}

        <div className="hidden sm:flex items-center">
          {pages.map((item, idx) =>
            item === "ellipsis" ? (
              <span
                key={`e-${idx}`}
                className="px-3 py-2 text-sm text-slate-400"
              >
                …
              </span>
            ) : (
              <Link
                key={item}
                href={buildHref(item)}
                aria-current={item === currentPage ? "page" : undefined}
                className={`px-3.5 py-2 text-sm font-medium border-r border-slate-200 ${
                  item === currentPage
                    ? "bg-amazon-navy text-white font-bold"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {item}
              </Link>
            )
          )}
        </div>

        <span className="sm:hidden px-4 py-2 text-xs font-semibold text-slate-700 border-r border-slate-200">
          Page {currentPage} of {totalPages}
        </span>

        {currentPage < totalPages ? (
          <Link
            href={buildHref(currentPage + 1)}
            className="flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Next <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span className="flex items-center gap-1 px-3.5 py-2 text-sm text-slate-400 cursor-not-allowed">
            Next <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </nav>
  );
}
