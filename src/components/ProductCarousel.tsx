"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";

interface ProductCarouselProps {
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  products: Product[];
}

export function ProductCarousel({
  title,
  subtitle,
  viewAllHref,
  viewAllLabel = "See more",
  products,
}: ProductCarouselProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const scrollBy = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const distance = scrollRef.current.clientWidth * 0.78;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  if (products.length === 0) return null;

  return (
    <section className="rounded-md bg-white p-4 sm:p-5 shadow-sm border border-slate-200/80">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="text-sm font-medium text-amazon-teal hover:text-amazon-teal-hover hover:underline"
          >
            {viewAllLabel}
          </Link>
        )}
      </div>

      <div className="relative group/carousel">
        <button
          type="button"
          onClick={() => scrollBy("left")}
          aria-label={`Scroll ${title} left`}
          className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 z-10 h-16 w-10 items-center justify-center rounded-r-md bg-white/95 text-slate-700 shadow-md border border-slate-200 opacity-0 group-hover/carousel:opacity-100 transition-opacity hover:bg-white"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <div
          ref={scrollRef}
          className="no-scrollbar flex gap-3 overflow-x-auto pb-1 scroll-smooth"
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollBy("right")}
          aria-label={`Scroll ${title} right`}
          className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-10 h-16 w-10 items-center justify-center rounded-l-md bg-white/95 text-slate-700 shadow-md border border-slate-200 opacity-0 group-hover/carousel:opacity-100 transition-opacity hover:bg-white"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
    </section>
  );
}
