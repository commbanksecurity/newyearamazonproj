"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Gift, Plus, Ruler, Truck } from "lucide-react";
import { Product } from "@/types";
import { ProductImage } from "@/components/ProductImage";
import { StarRating } from "@/components/StarRating";
import { useCart } from "@/context/CartContext";
import { getProductSizing } from "@/lib/sizing";

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const sizing = getProductSizing(product);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white transition-all duration-200 hover:border-emerald-200 hover:shadow-lg hover:-translate-y-0.5 ${
        compact ? "w-[235px] shrink-0 p-3.5" : "p-4"
      }`}
    >
      <div>
        {/* Image Frame + Floating Pill Badges */}
        <Link
          href={`/products/${product.id}`}
          className="relative block overflow-hidden rounded-xl bg-slate-50"
        >
          <ProductImage
            src={product.image_url}
            alt={product.name}
            className={`w-full transition-transform duration-300 group-hover:scale-[1.03] ${
              compact ? "h-44" : "h-52"
            }`}
          />

          <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
            {product.is_deal && product.discount_percent >= 15 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-ozzy-deal px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                <Gift className="h-3 w-3" /> -{product.discount_percent}%
              </span>
            )}
            {product.is_best_seller && (
              <span className="rounded-full bg-white/95 backdrop-blur-xs px-2.5 py-0.5 text-[11px] font-bold text-ozzy-primary shadow-sm border border-emerald-100">
                Popular
              </span>
            )}
          </div>
        </Link>

        {/* Brand & Title */}
        <div className="mt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {product.brand}
          </p>
          <Link
            href={`/products/${product.id}`}
            className="mt-1 block line-clamp-2 text-sm font-semibold leading-snug text-ozzy-ink group-hover:text-ozzy-primary transition-colors"
            title={product.name}
          >
            {product.name}
          </Link>
        </div>

        {/* Rating */}
        <div className="mt-2">
          <StarRating
            rating={product.rating}
            reviewCount={product.review_count}
          />
        </div>

        {/* Price Row */}
        <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
          <span className="text-lg font-extrabold tracking-tight text-ozzy-ink">
            ${product.price.toFixed(2)}
          </span>
          {product.original_price && (
            <span className="text-xs font-medium text-slate-400 line-through">
              ${product.original_price.toFixed(2)}
            </span>
          )}
        </div>

        {/* Delivery Info */}
        <div className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-500">
          <Truck className="h-3.5 w-3.5 text-ozzy-primary shrink-0" />
          <span>
            {product.is_prime
              ? "2-Day Holiday Express AU"
              : "Free AU Delivery $100+"}
          </span>
        </div>

        {/* Size Availability Pill */}
        {sizing && (
          <div className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-ozzy-primary">
            <Ruler className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{sizing.badge}</span>
          </div>
        )}
      </div>

      {/* Add to Bag or Select Size CTA */}
      {sizing ? (
        <Link
          href={`/products/${product.id}`}
          className="mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-ozzy-primary py-2 px-3 text-xs font-semibold text-white hover:bg-ozzy-primary-hover shadow-xs transition-all"
        >
          <Ruler className="h-3.5 w-3.5" aria-hidden="true" /> Select Size
        </Link>
      ) : (
        <button
          type="button"
          onClick={handleAdd}
          className={`mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-xs font-semibold transition-all ${
            justAdded
              ? "bg-emerald-600 text-white"
              : "bg-ozzy-primary text-white hover:bg-ozzy-primary-hover shadow-xs"
          }`}
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" /> Added to Bag
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" /> Add to Bag
            </>
          )}
        </button>
      )}
    </article>
  );
}
