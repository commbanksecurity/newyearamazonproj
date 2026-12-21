"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, ShoppingCart } from "lucide-react";
import { Product } from "@/types";
import { ProductImage } from "@/components/ProductImage";
import { StarRating } from "@/components/StarRating";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const whole = Math.floor(product.price);
  const cents = Math.round((product.price - whole) * 100)
    .toString()
    .padStart(2, "0");

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      className={`group flex flex-col justify-between rounded-md border border-slate-200 bg-white transition-shadow hover:shadow-md ${
        compact ? "w-[220px] shrink-0 p-3" : "p-3.5"
      }`}
    >
      <div>
        {/* Badges */}
        <div className="mb-2 flex min-h-[22px] flex-wrap items-center gap-1.5">
          {product.is_best_seller && (
            <span className="rounded-sm bg-[#D14900] px-2 py-0.5 text-[11px] font-bold tracking-tight text-white">
              Best Seller
            </span>
          )}
          {product.is_deal && product.discount_percent >= 15 && (
            <span className="rounded-sm bg-amazon-deal px-2 py-0.5 text-[11px] font-bold text-white">
              Limited time deal
            </span>
          )}
        </div>

        {/* Image */}
        <Link href={`/products/${product.id}`} className="block">
          <ProductImage
            src={product.image_url}
            alt={product.name}
            className={`w-full rounded ${
              compact ? "h-40" : "h-48 sm:h-52"
            } group-hover:opacity-95`}
          />
        </Link>

        {/* Brand + Title */}
        <div className="mt-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            {product.brand}
          </p>
          <Link
            href={`/products/${product.id}`}
            className="mt-0.5 block line-clamp-2 text-sm font-medium leading-snug text-slate-900 hover:text-amazon-teal-hover"
            title={product.name}
          >
            {product.name}
          </Link>
        </div>

        {/* Rating + Bought Count */}
        <div className="mt-1.5">
          <StarRating
            rating={product.rating}
            reviewCount={product.review_count}
          />
          {!compact && (
            <p className="mt-0.5 text-[11px] text-slate-500">
              {product.bought_past_month}
            </p>
          )}
        </div>

        {/* Amazon-style Price */}
        <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
          {product.discount_percent > 0 && (
            <span className="text-sm font-semibold text-amazon-deal">
              -{product.discount_percent}%
            </span>
          )}
          <span className="inline-flex items-start font-bold text-slate-900">
            <span className="text-xs mt-0.5">$</span>
            <span className="text-xl leading-none">
              {whole.toLocaleString()}
            </span>
            <span className="text-xs mt-0.5">{cents}</span>
          </span>
          {product.original_price && (
            <span className="text-xs text-slate-500 line-through">
              ${product.original_price.toFixed(2)}
            </span>
          )}
        </div>

        {/* Prime / Delivery line */}
        <div className="mt-1 text-xs text-slate-600">
          {product.is_prime ? (
            <span className="inline-flex items-center gap-1">
              <span className="font-extrabold italic text-[#00A8E1]">
                prime
              </span>
              <span className="text-slate-600">FREE delivery</span>
            </span>
          ) : (
            <span>FREE shipping on orders $35+</span>
          )}
        </div>
      </div>

      {/* Add to Cart Button */}
      <button
        type="button"
        onClick={handleAdd}
        className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-full py-1.5 px-3 text-xs font-semibold transition-colors ${
          justAdded
            ? "bg-emerald-600 text-white"
            : "bg-amazon-yellow text-slate-900 hover:bg-amazon-yellow-hover border border-[#FCD200]"
        }`}
      >
        {justAdded ? (
          <>
            <Check className="h-3.5 w-3.5" /> Added to Cart
          </>
        ) : (
          <>
            <ShoppingCart className="h-3.5 w-3.5" /> Add to Cart
          </>
        )}
      </button>
    </article>
  );
}
